class Container {
    public function __construct(public string $code, public int $weight) {}

    public function __toString(): string {
        return "Container({$this->code})";
    }
}
