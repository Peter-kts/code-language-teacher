<?php
class Book {
    public bool $checkedOut = false;

    public function __construct(public string $title, public string $author) {}
}

class Library {
    private array $books = []; // title => Book

    public function add(Book $book): void {
        $this->books[$book->title] = $book;
    }

    public function checkout(string $title): void {
        $book = $this->books[$title] ?? null;
        if ($book === null) throw new RuntimeException("no book called $title");
        if ($book->checkedOut) throw new RuntimeException("$title is already checked out");
        $book->checkedOut = true;
    }

    public function returnBook(string $title): void {
        $book = $this->books[$title] ?? null;
        if ($book === null || !$book->checkedOut) throw new RuntimeException("$title isn't checked out");
        $book->checkedOut = false;
    }

    public function available(): array {
        $titles = [];
        foreach ($this->books as $book) {
            if (!$book->checkedOut) $titles[] = $book->title;
        }
        sort($titles);
        return $titles;
    }
}

$library = new Library();
$library->add(new Book("Dune", "Frank Herbert"));
$library->add(new Book("Emma", "Jane Austen"));
$library->checkout("Dune");
print_r($library->available());
