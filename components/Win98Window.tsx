interface Win98WindowProps {
  title: string;
  children: React.ReactNode;
}

export default function Win98Window({ title, children }: Win98WindowProps) {
  return (
    <div className="window">
      <div className="title-bar">
        <div className="title-bar-text">{title}</div>
        <div className="title-bar-controls">
          <button aria-label="Minimize"></button>
          <button aria-label="Maximize"></button>
          <button aria-label="Close"></button>
        </div>
      </div>
      <div className="window-body">{children}</div>
    </div>
  );
}
