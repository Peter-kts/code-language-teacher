<?php
// Bank Account. Write it from scratch.
//
// Write a class named BankAccount:
//   new BankAccount($owner, $balance = 0)   keeps $account->owner, $account->balance and
//                                           $account->history, an array like ["deposit 50", "withdraw 20"]
//   deposit($amount)    adds it, notes "deposit <amount>" in the history, returns the new balance.
//                       Throw an exception if the amount isn't more than 0.
//   withdraw($amount)   takes it out, notes "withdraw <amount>", returns the new balance.
//                       Throw an exception if the amount isn't more than 0 or is more than the balance.
//   A refused deposit or withdrawal changes nothing.
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.



// Try it: once BankAccount is written, select these lines and press Ctrl+/ to switch them on.
// $account = new BankAccount("Ada", 100);
// $account->deposit(50);
// $account->withdraw(30);
// echo $account->balance, " ", implode(", ", $account->history), "\n";
