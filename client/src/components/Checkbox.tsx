interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
}

export function Checkbox({ checked, onChange }: CheckboxProps) {
  return (
    <div
      className={`checkbox ${checked ? 'checked' : ''}`}
      onClick={onChange}
      role="checkbox"
      aria-checked={checked}
    />
  );
}
