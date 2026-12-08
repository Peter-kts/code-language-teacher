<?php
class BankAccount {
    public array $history = [];

    public function __construct(public string $owner, public int $balance = 0) {}

    public function deposit(int $amount): int {
        if ($amount <= 0) throw new InvalidArgumentException("a deposit must be more than 0");
        $this->balance += $amount;
        $this->history[] = "deposit $amount";
        return $this->balance;
    }

    public function withdraw(int $amount): int {
        if ($amount <= 0) throw new InvalidArgumentException("a withdrawal must be more than 0");
        if ($amount > $this->balance) throw new RuntimeException("not enough money");
        $this->balance -= $amount;
        $this->history[] = "withdraw $amount";
        return $this->balance;
    }
}

$account = new BankAccount("Ada", 100);
$account->deposit(50);
$account->withdraw(30);
echo $account->balance, " ", implode(", ", $account->history), "\n";
