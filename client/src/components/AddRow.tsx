import { useState, KeyboardEvent } from 'react';

interface AddRowProps {
  placeholder: string;
  onAdd: (text: string) => void;
  buttonLabel?: string;
}

export function AddRow({ placeholder, onAdd, buttonLabel = '+' }: AddRowProps) {
  const [text, setText] = useState('');

  const submit = () => {
    if (text.trim()) {
      onAdd(text.trim());
      setText('');
    }
  };

  return (
    <div className="add-row">
      <input
        className="add-input"
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && submit()}
      />
      <button className="add-btn" onClick={submit}>{buttonLabel}</button>
    </div>
  );
}
