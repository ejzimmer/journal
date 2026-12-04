type CustomPatternLinkProps = {
  name: string;
  onClick: () => void;
};

export function CustomPatternLink({ name, onClick }: CustomPatternLinkProps) {
  return (
    <button className="custom-pattern-link" onClick={onClick}>
      {name}
    </button>
  );
}
