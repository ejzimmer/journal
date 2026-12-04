type PatternLinkProps = {
  name: string;
  onClick: () => void;
};

export function PatternLink({ name, onClick }: PatternLinkProps) {
  return (
    <button className="pattern-link" onClick={onClick}>
      {name}
    </button>
  );
}
