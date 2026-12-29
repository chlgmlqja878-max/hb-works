"""클로드 코드 대화 기록에서 작업 시간과 토큰을 센다.

쓰는 법: python tools/usage.py 대화기록.jsonl [--turns]
- 작업 시간: 부탁을 받은 때부터 답을 마칠 때까지. 사람의 답을 기다린 시간은 뺀다. 10분 넘게 아무 기록이 없으면 10분까지만 센다.
- 토큰: 새로 읽은 글, 다시 읽은 글(같은 대화를 이어 갈 때마다 되읽는 양), 쓴 글을 따로 센다. 도우미 AI가 쓴 것도 더한다.
대화 내용은 어디에도 보내거나 저장하지 않고 숫자만 보여 준다.
"""
import json
import sys
from datetime import datetime, timedelta
from pathlib import Path

IDLE = 600  # 이보다 긴 빈틈은 쉬는 시간으로 본다(초)
ASK = {"AskUserQuestion", "ExitPlanMode"}


def rows(path):
    for line in open(path, encoding="utf-8"):
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if d.get("timestamp") and d.get("type") in ("user", "assistant"):
            yield d


def text_of(d):
    c = d["message"].get("content")
    return c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if x.get("type") == "text")


def count(path, turns=None):
    """(일한 초, {새로 읽음, 다시 읽음, 씀}, 부탁 수)"""
    asks, seen, spent, asked, last, now = set(), {}, 0.0, 0, None, None
    for d in rows(path):
        t, c = datetime.fromisoformat(d["timestamp"].replace("Z", "+00:00")), d["message"].get("content")
        parts = c if isinstance(c, list) else []
        person = False
        if d["type"] == "assistant":
            asks |= {x["id"] for x in parts if x.get("type") == "tool_use" and x["name"] in ASK}
            if d["message"].get("usage"):
                seen[d["message"]["id"]] = (d["message"]["usage"], now)
        elif any(x.get("type") == "tool_result" for x in parts):
            person = any(x.get("tool_use_id") in asks for x in parts)
        else:
            s = text_of(d)
            auto = d.get("isMeta") or d.get("isCompactSummary") or "<task-notification>" in s or s.startswith("This session is being continued")
            person = not auto
            if person and s.strip():
                asked += 1
                now = len(turns) if turns is not None else None
                if turns is not None:
                    turns.append([t, 0.0, 0, 0, 0, " ".join(s.split())[:70]])
        if last is not None and not person:
            gap = min(max(0, (t - last).total_seconds()), IDLE)
            spent += gap
            if turns:
                turns[-1][1] += gap
        last = t
    total = dict(new=0, again=0, wrote=0)
    for u, k in seen.values():
        x = ((u.get("input_tokens") or 0) + (u.get("cache_creation_input_tokens") or 0), u.get("cache_read_input_tokens") or 0, u.get("output_tokens") or 0)
        for n, v in zip(total, x):
            total[n] += v
        if turns and k is not None:
            for j in range(3):
                turns[k][2 + j] += x[j]
    return spent, total, asked


def main():
    path, turns = Path(sys.argv[1]), [] if "--turns" in sys.argv else None
    spent, total, asked = count(path, turns)
    for sub in path.with_suffix("").glob("subagents/*.jsonl"):
        for k, v in count(sub)[1].items():
            total[k] += v
    for t, s, a, b, c, text in turns or ():
        print(f"{t + timedelta(hours=9):%m-%d %H:%M} {s / 60:6.0f}분 새로 {a:>9,} 다시 {b:>12,} 씀 {c:>8,}  {text}")
    print(f"작업 시간 {spent / 3600:.1f}시간, 부탁 {asked}번")
    print(f"새로 읽음 {total['new']:,} / 다시 읽음 {total['again']:,} / 씀 {total['wrote']:,} / 모두 {sum(total.values()):,}")


if __name__ == "__main__":
    main()
