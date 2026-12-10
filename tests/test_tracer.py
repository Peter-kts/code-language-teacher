import io
import json
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src", "python"))

from tracer import run_tests, run_traced  # noqa: E402


def run(source, **kwargs):
    return json.loads(run_traced(source, **kwargs))


class TracerTest(unittest.TestCase):
    def test_for_loop_over_list_points_at_each_box(self):
        result = run("nums = [3, 1, 3]\nfor n in nums:\n    print(n)\n")
        self.assertTrue(result["ok"])
        self.assertIsNone(result["error"])
        [pointer] = result["pointers"]
        self.assertEqual(pointer["label"], "n")
        self.assertEqual(pointer["target"], "nums")
        body_steps = [s for s in result["steps"] if s["line"] == 3]
        self.assertEqual([s["hidden"][pointer["var"]] for s in body_steps], [0, 1, 2])
        self.assertEqual(result["stdout"], "3\n1\n3\n")
        self.assertNotIn(pointer["var"], body_steps[0]["vars"])

    def test_two_loops_over_one_list_share_a_pointer(self):
        result = run("s = [4, 8]\nfor c in s:\n    a = c\nfor c in s:\n    b = c\n")
        self.assertIsNone(result["error"])
        [pointer] = result["pointers"]
        second = [st for st in result["steps"] if st["line"] == 5]
        # The second loop starts its arrow at box 0, not where the first loop ended.
        self.assertEqual([st["hidden"][pointer["var"]] for st in second], [0, 1])

    def test_index_pointers_for_range_len_and_subscript(self):
        src = "a = [1, 2, 3]\nl, r = 0, len(a) - 1\nwhile l < r:\n    a[l], a[r] = a[r], a[l]\n    l += 1\n    r -= 1\nfor i in range(len(a)):\n    pass\n"
        result = run(src)
        labels = {(p["label"], p["target"]) for p in result["pointers"]}
        self.assertEqual(labels, {("i", "a"), ("l", "a"), ("r", "a")})
        last = result["steps"][-1]["vars"]["a"]
        self.assertEqual([item["value"] for item in last["items"]], [3, 2, 1])

    def test_syntax_error_reports_line(self):
        result = run("for x in [1, 2]\n    print(x)\n")
        self.assertFalse(result["ok"])
        self.assertEqual(result["error"]["kind"], "syntax")
        self.assertEqual(result["error"]["line"], 1)

    def test_runtime_error_keeps_steps(self):
        result = run("xs = [1]\ny = xs[5]\n")
        self.assertTrue(result["ok"])
        self.assertEqual(result["error"]["line"], 2)
        self.assertIn("IndexError", result["error"]["message"])
        self.assertGreater(len(result["steps"]), 0)

    def test_console_notes_the_line_and_step_of_each_print(self):
        src = "def show(x):\n    print('x is', x)\n\nfor n in [1, 2]:\n    show(n)\nprint('done', end='')\n"
        result = run(src)
        console = result["console"]
        self.assertEqual([(c["text"], c["line"], c["stream"]) for c in console], [
            ("x is 1\n", 2, "stdout"),
            ("x is 2\n", 2, "stdout"),
            ("done", 6, "stdout"),
        ])
        steps = result["steps"]
        for entry in console:
            # It shows on the step after its line ran, which already has it in stdout.
            self.assertEqual(steps[entry["step"] - 1]["line"], entry["line"])
            self.assertTrue(steps[entry["step"]]["stdout"].endswith(entry["text"]))

    def test_console_catches_stderr_and_logging(self):
        src = "import sys, logging\nprint('oops', file=sys.stderr)\nlogging.basicConfig(format='%(levelname)s %(message)s')\nlogging.warning('careful')\n"
        result = run(src)
        self.assertEqual([(c["stream"], c["text"], c["line"]) for c in result["console"]], [
            ("stderr", "oops\n", 2),
            ("stderr", "WARNING careful\n", 4),
        ])
        self.assertEqual(result["stdout"], "")
        # The next run starts with a fresh console rather than the old one.
        again = run("import logging\nlogging.warning('again')\n")
        self.assertEqual([c["text"] for c in again["console"]], ["WARNING:root:again\n"])

    def test_named_logger_handlers_do_not_outlive_their_run(self):
        src = "import logging\nlog = logging.getLogger('ct-test')\nif not log.handlers:\n    log.addHandler(logging.StreamHandler())\nlog.warning('hi')\n"
        self.assertEqual([c["text"] for c in run(src)["console"]], ["hi\n"])
        self.assertEqual([c["text"] for c in run(src)["console"]], ["hi\n"])

    def test_runtime_error_has_a_traceback_of_user_frames(self):
        src = "def inner(xs):\n    return xs[3]\n\ndef outer():\n    return inner([1])\n\nprint('start')\nouter()\n"
        result = run(src)
        error = result["error"]
        self.assertEqual(error["traceback"], [
            {"line": 8, "func": "<module>"},
            {"line": 5, "func": "outer"},
            {"line": 2, "func": "inner"},
        ])
        self.assertEqual(error["line"], 2)
        self.assertEqual(result["console"][0]["text"], "start\n")

    def test_infinite_loop_is_cut_off(self):
        result = run("i = 0\nwhile True:\n    i += 1\n", max_steps=100)
        self.assertTrue(result["truncated"])
        self.assertEqual(len(result["steps"]), 100)

    def test_function_frames_are_traced(self):
        src = "def total(xs):\n    s = 0\n    for x in xs:\n        s += x\n    return s\n\nprint(total([1, 2]))\n"
        result = run(src)
        funcs = {s["func"] for s in result["steps"]}
        self.assertIn("total", funcs)
        self.assertEqual(result["stdout"], "3\n")
        self.assertNotIn("total", result["steps"][-1]["vars"])

    def test_class_instances_are_drawn_as_nodes_shared_by_id(self):
        src = "def f(head):\n    prev = None\n    cur = head\n    while cur:\n        nxt = cur.next\n        cur.next = prev\n        prev = cur\n        cur = nxt\n    return prev\n"
        result = run(src, call={"name": "f", "args": [[1, 2, 3]]}, node_io={"args": ["list"], "result": "list"})
        self.assertIsNone(result["error"])
        self.assertEqual(result["result"]["items"][0]["value"], 3)
        first = next(s for s in result["steps"] if s["func"] == "f")
        head = first["vars"]["head"]
        self.assertEqual(head["type"], "ref")
        self.assertEqual(head["cls"], "ListNode")
        node = first["nodes"][str(head["id"])]
        self.assertEqual([k for k, _ in node["fields"]], ["val", "next"])
        self.assertEqual(node["fields"][1][1]["type"], "ref")
        self.assertEqual(len(first["nodes"]), 3)

    def test_a_cycle_is_listed_once(self):
        src = "def f(head):\n    return head.val\n"
        result = run(src, call={"name": "f", "args": [{"values": [1, 2], "pos": 0}]}, node_io={"args": ["cycle"]})
        nodes = next(s for s in result["steps"] if s["func"] == "f")["nodes"]
        self.assertEqual(len(nodes), 2)

    def test_trees_come_in_and_go_out_in_level_order(self):
        src = "def f(root):\n    root.left, root.right = root.right, root.left\n    return root\n"
        out = json.loads(run_tests(src, "f", [{"args": [[2, 1, 3, None, 4]], "expected": [2, 3, 1, None, None, None, 4]}], node_io={"args": ["tree"], "result": "tree"}))
        self.assertTrue(out[0]["passed"], out)

    def test_speed_cases_count_steps_and_stop_when_over(self):
        src = "def f(n):\n    t = 0\n    for i in range(n):\n        t += i\n    return t\n"
        fast, slow = json.loads(run_tests(src, "f", [{"args": [10], "expected": 45, "maxSteps": 100}, {"args": [1000], "expected": 499500, "maxSteps": 100}]))
        self.assertTrue(fast["passed"])
        self.assertEqual(fast["steps"], 23)
        self.assertFalse(slow["passed"])
        self.assertTrue(slow["error"].startswith("too slow"))


if __name__ == "__main__":
    unittest.main()


TWO_SUM = """def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        if target - num in seen:
            return [seen[target - num], i]
        seen[num] = i
"""


class ProblemTest(unittest.TestCase):
    def test_traces_called_function(self):
        result = run(TWO_SUM, call={"name": "twoSum", "args": [[2, 7, 11, 15], 9]})
        self.assertIsNone(result["error"])
        self.assertEqual(result["call"], "twoSum([2, 7, 11, 15], 9)")
        self.assertEqual([x["value"] for x in result["result"]["items"]], [0, 1])
        self.assertIn(("i", "nums"), {(p["label"], p["target"]) for p in result["pointers"]})
        last = result["steps"][-1]
        self.assertEqual(last["func"], "twoSum")
        self.assertEqual(last["vars"]["seen"]["type"], "dict")

    def test_missing_function_is_reported(self):
        result = run("x = 1\n", call={"name": "twoSum", "args": [[1], 1]})
        self.assertIn("twoSum", result["error"]["message"])

    def test_run_tests(self):
        from tracer import run_tests

        cases = [
            {"args": [[2, 7, 11, 15], 9], "expected": [0, 1], "unordered": True},
            {"args": [[3, 2, 4], 6], "expected": [1, 2], "unordered": True},
            {"args": [[3, 3], 6], "expected": [0, 1], "unordered": True},
        ]
        self.assertTrue(all(r["passed"] for r in json.loads(run_tests(TWO_SUM, "twoSum", cases))))
        wrong = json.loads(run_tests("def twoSum(nums, target):\n    return [0, 0]\n", "twoSum", cases))
        self.assertEqual([r["passed"] for r in wrong], [False, False, False])
        slow = json.loads(run_tests("def twoSum(nums, target):\n    while True:\n        pass\n", "twoSum", cases[:1], max_seconds=0.2))
        self.assertIn("too long", slow[0]["error"])


def strict_json(text):
    """Parse like the browser does: no Infinity or NaN."""

    def reject(token):
        raise ValueError(f"not valid JSON in a browser: {token}")

    return json.loads(text, parse_constant=reject)


def after_line(result, line):
    """Steps whose previous step in the same call was on `line`."""
    steps = result["steps"]
    out = []
    for i, step in enumerate(steps):
        prev = next((s for s in reversed(steps[:i]) if s["frame"] == step["frame"]), None)
        if prev is not None and prev["line"] == line:
            out.append(step)
    return out


class RecordTest(unittest.TestCase):
    def test_records_each_part_of_an_assignment(self):
        src = 'nums = [4, 8]\nages = {"test": 12}\ntotal = 0\nfor n in nums:\n    total += n + ages["test"]\n'
        result = run(src)
        [plan] = [p for p in result["plans"] if p["line"] == 5]
        self.assertEqual(plan["op"], "+")
        self.assertEqual(plan["targets"], [{"kind": "name", "name": "total"}])
        value = plan["value"]
        self.assertEqual((value["kind"], value["op"], value["text"]), ("bin", "+", 'n + ages["test"]'))
        n, ages = value["left"], value["right"]
        self.assertEqual((n["kind"], n["name"], n["start"], n["end"]), ("name", "n", 14, 15))
        self.assertEqual((ages["kind"], ages["name"], ages["text"]), ("sub", "ages", 'ages["test"]'))
        self.assertEqual(ages["key"]["value"], ["'test'", None])
        first, second = after_line(result, 5)
        ran = lambda step, part: step["ran"][str(part["id"])]  # noqa: E731
        self.assertEqual([ran(first, n), ran(first, ages), ran(first, value)], [["4", 4], ["12", 12], ["16", 16]])
        self.assertEqual(ran(second, n), ["8", 8])
        self.assertNotIn("_ct_rec", result["steps"][-1]["vars"])

    def test_recording_keeps_what_the_code_does(self):
        src = """
calls = []
def key():
    calls.append(1)
    return 'k'
def boom():
    raise ValueError('should not run')
xs = [1, 2, 3, 4]
d = {'k': 1}
d[key()] += 10
a = xs[0] or boom()
ys = xs[1:3]
zs = [*xs, 9]
ok = 1 < xs[1] < 5
w = (v := 3) + 1
sq = [k * k for k in xs]
inc = lambda q: q + 1
first, *rest = xs
t: int = inc(5)
s = f"{a}!"
xs.append(t)
got = d.get('k', 0) + d.get('missing', 7)
def gen():
    y = yield 1
    yield y * 2
g = gen()
nxt = next(g)
again = g.send(5)
class Box:
    size = len(xs) * 2
big = Box.size
print(a, ys, zs, ok, w, sq, first, rest, t, s, got, nxt, again, big, len(calls))
"""
        plain = io.StringIO()
        old = sys.stdout
        sys.stdout = plain
        try:
            exec(compile(src, "<plain>", "exec"), {})
        finally:
            sys.stdout = old
        result = run(src)
        self.assertIsNone(result["error"])
        self.assertEqual(result["stdout"], plain.getvalue())
        self.assertIn(" 1\n", result["stdout"])  # key() ran once for `d[key()] += 10`

    def test_errors_still_point_at_the_line(self):
        result = run('ages = {"a": 1}\ntotal = 0\ntotal += ages["b"]\n')
        self.assertEqual(result["error"]["line"], 3)
        self.assertIn("KeyError", result["error"]["message"])

    def test_each_frame_keeps_its_own_values(self):
        src = "def fact(n):\n    r = 1 if n <= 1 else n * fact(n - 1)\n    return r\n\nfact(3)\n"
        result = run(src)
        [plan] = [p for p in result["plans"] if p["line"] == 2]
        root = str(plan["value"]["id"])
        # Inner calls finish first: 1, then 2 * 1, then 3 * 2.
        self.assertEqual([s["ran"][root][1] for s in after_line(result, 2)], [1, 2, 6])

    def test_a_generator_stays_one_call_across_yields(self):
        src = "def running(xs):\n    total = 0\n    for x in xs:\n        total += x\n        yield total\n\nout = list(running([1, 2]))\n"
        result = run(src)
        self.assertEqual(len({s["frame"] for s in result["steps"] if s["func"] == "running"}), 1)
        # Each resume picks up from the step before its yield.
        self.assertEqual([s["line"] for s in after_line(result, 5)], [3, 3])

    def test_describing_a_value_does_not_trace_the_users_repr(self):
        src = 'class Node:\n    def __repr__(self):\n        return "Node"\n\na = Node()\nb = a\n'
        result = run(src)
        self.assertNotIn("__repr__", {s["func"] for s in result["steps"]})
        [plan] = [p for p in result["plans"] if p["line"] == 6]
        self.assertEqual(after_line(result, 6)[0]["ran"][str(plan["value"]["id"])], ["Node", None])

    def test_loops_say_which_list_they_walk(self):
        result = run("nums = [5]\nfor n in nums:\n    pass\nfor i, m in enumerate(nums):\n    pass\n")
        self.assertEqual(
            result["loops"],
            [
                {"item": "n", "over": "nums", "index": None, "start": 10, "end": 14, "line": 2},
                {"item": "m", "over": "nums", "index": "i", "start": 23, "end": 27, "line": 4},
            ],
        )

    def test_method_calls_and_dict_get_are_recorded(self):
        result = run("stack = []\nn = 4\nstack.append(n)\ncounts = {}\ncounts['a'] = counts.get('a', 0) + 1\n")
        append = next(p for p in result["plans"] if p["line"] == 3)
        self.assertEqual((append["op"], append["targets"]), ("call", [{"kind": "name", "name": "stack"}]))
        self.assertEqual(append["value"]["parts"][0]["name"], "n")
        get = next(p for p in result["plans"] if p["line"] == 5)["value"]["left"]
        self.assertEqual((get["kind"], get["name"], get["key"]["value"]), ("sub", "counts", ["'a'", None]))

    def test_infinity_and_nan_stay_valid_json(self):
        out = run_traced("best = float('inf')\nworst = -best\nnan = best - best\nbest += 1\n")
        result = strict_json(out)
        self.assertIsNone(result["error"])
        last = result["steps"][-1]["vars"]
        self.assertEqual([last[k]["repr"] for k in ("best", "worst", "nan")], ["inf", "-inf", "nan"])

    def test_sets_are_boxes_sorted_when_they_can_be(self):
        result = run("seen = set()\nseen.add(3)\nseen.add(1)\nx = 0\n")
        seen = result["steps"][-1]["vars"]["seen"]
        self.assertEqual(seen["type"], "list")
        self.assertTrue(seen["set"])
        self.assertEqual([i["value"] for i in seen["items"]], [1, 3])

    def test_if_and_while_tests_record_whether_they_were_true(self):
        result = run("n = 3\nwhile n > 1:\n    n -= 1\nif n == 0:\n    x = 1\nelif n == 1:\n    x = 2\n")
        checks = {c["line"]: c for c in result["checks"]}
        self.assertEqual([checks[k]["kind"] for k in (2, 4, 6)], ["while", "if", "elif"])
        outcomes = [st["ran"][str(checks[2]["id"])][0] for st in result["steps"] if str(checks[2]["id"]) in st.get("ran", {})]
        self.assertEqual(outcomes, ["True", "True", "False"])
        [block] = result["blocks"]
        self.assertEqual((block["line"], block["end"], block["kind"], block["check"]), (2, 3, "while", checks[2]["id"]))

    def test_for_loops_record_how_many_passes_they_make(self):
        result = run("nums = [5, 6, 7]\nfor n in nums:\n    pass\nfor i in range(4):\n    pass\n")
        lengths = [st["ran"][str(b["id"])][1] for b in result["blocks"] for st in result["steps"] if str(b["id"]) in st.get("ran", {})]
        self.assertEqual(lengths, [3, 4])

    def test_grid_cells_and_heaps_are_found(self):
        result = run("import heapq\ngrid = [[1]]\nr = c = 0\nx = grid[r][c]\nh = []\nheapq.heappush(h, 2)\n")
        self.assertEqual(result["cells"], [{"row": "r", "col": "c", "target": "grid"}])
        self.assertEqual(result["heaps"], ["h"])

    def test_steps_carry_the_call_stack_and_what_calls_gave_back(self):
        result = run("def f(n):\n    if n == 0:\n        return 7\n    got = f(n - 1)\n    return got\nx = f(1)\n")
        deepest = max((st for st in result["steps"] if st.get("stack")), key=lambda st: len(st["stack"]))
        self.assertEqual([(c["func"], c.get("args")) for c in deepest["stack"]], [("<module>", None), ("f", "n=1"), ("f", "n=0")])
        self.assertEqual(deepest["stack"][1]["line"], 4)
        returned = [st["returned"] for st in result["steps"] if st.get("returned")]
        self.assertEqual(returned, [{"func": "f", "value": ["7", 7]}, {"func": "f", "value": ["7", 7]}])

    def test_a_class_body_using_super_gives_nothing_back(self):
        # Its body hands back the __class__ cell that super() needs: not something to show.
        source = "class A:\n    def f(self):\n        return 1\nclass B(A):\n    def f(self):\n        return super().f()\nx = 1\n"
        result = run(source)
        self.assertFalse([st["returned"] for st in result["steps"] if st.get("returned") and "cell" in str(st["returned"])])

    def test_a_call_that_raises_gives_nothing_back(self):
        result = run("def f():\n    raise ValueError()\ntry:\n    f()\nexcept ValueError:\n    x = 1\n")
        self.assertFalse([st for st in result["steps"] if st.get("returned")])

    def test_closures_show_what_they_remember(self):
        source = "def outer():\n    n = 1\n    def inner():\n        return n\n    return inner\nf = outer()\nf()\ng = len\n"
        result = run(source)
        last = result["steps"][-1]["vars"]
        self.assertEqual(last["f"]["repr"], "<function inner>")
        self.assertEqual(last["f"]["captured"]["n"]["value"], 1)
        self.assertNotIn("g", last)  # plain functions stay hidden
        self.assertTrue(any(s.get("captured") == ["n"] for s in result["steps"] if s["func"] == "inner"))

    def test_lists_carry_an_id_so_sharing_shows(self):
        last = run("a = [1]\nb = a\nc = a[:]\nt = (1,)\n")["steps"][-1]["vars"]
        self.assertEqual(last["a"]["id"], last["b"]["id"])
        self.assertNotEqual(last["a"]["id"], last["c"]["id"])
        self.assertNotIn("id", last["t"])

    def test_run_cases_call_the_code_they_are_given(self):
        source = "def pair(a, b):\n    return (a, b)\n"
        cases = [
            {"args": [], "run": "x = pair(1, 2)\nreturn [x, pair(3, 4)]", "expected": [[1, 2], [3, 4]]},
            {"args": [], "run": "return pair(1, 2)", "expected": [2, 1]},
        ]
        results = json.loads(run_tests(source, "pair", cases))
        self.assertEqual([r["passed"] for r in results], [True, False])

    def test_wrapped_closures_and_lists_of_closures_show(self):
        source = (
            "from functools import wraps\n"
            "def deco(fn):\n"
            "    @wraps(fn)\n"
            "    def wrapper():\n"
            "        return fn()\n"
            "    return wrapper\n"
            "@deco\n"
            "def hi():\n"
            "    return 1\n"
            "hi()\n"
            "def make():\n"
            "    return [lambda: i for i in range(2)]\n"
            "fs = make()\n"
        )
        result = run(source)
        last = result["steps"][-1]["vars"]
        self.assertIn("fn", last["hi"]["captured"])  # wraps copies the name, but it is still a closure
        self.assertEqual(last["fs"]["items"][0]["captured"]["i"]["value"], 1)
        inside = [s for s in result["steps"] if s["func"] == "wrapper"]
        self.assertIn("fn", inside[0]["vars"])  # the remembered function shows
        self.assertEqual(inside[0]["captured"], ["fn"])
