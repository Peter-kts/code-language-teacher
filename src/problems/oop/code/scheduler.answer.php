<?php
class Task {
    // $order is when it was added, to break ties
    public function __construct(public string $name, public int $priority, public int $order) {}
}

class TaskScheduler {
    private array $tasks = [];
    private int $added = 0;

    public function add(string $name, int $priority): void {
        foreach ($this->tasks as $t) {
            if ($t->name === $name) throw new RuntimeException("$name is already waiting");
        }
        $this->added += 1;
        $this->tasks[] = new Task($name, $priority, $this->added);
    }

    private function best(): ?Task {
        $best = null;
        foreach ($this->tasks as $t) {
            if ($best === null || $t->priority > $best->priority
                || ($t->priority === $best->priority && $t->order < $best->order)) $best = $t;
        }
        return $best;
    }

    public function peek(): ?string {
        return $this->best()?->name;
    }

    public function nextTask(): ?string {
        $best = $this->best();
        if ($best === null) return null;
        array_splice($this->tasks, array_search($best, $this->tasks, true), 1);
        return $best->name;
    }

    public function size(): int {
        return count($this->tasks);
    }
}

$s = new TaskScheduler();
$s->add("email", 1);
$s->add("deploy", 5);
$s->add("lunch", 5);
echo $s->nextTask(), " ", $s->nextTask(), " ", $s->size(), "\n";
