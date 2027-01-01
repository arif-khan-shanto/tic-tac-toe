function IconButton({ children, ...props }) {
  return (
    <button
      type="button"
      className="rounded-md p-2 hover:bg-gray-200 dark:hover:bg-slate-700"
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}

// The theme lives on <html> and is first set by the inline script in layout.jsx,
// so the right icon is picked with CSS instead of React state.
function toggleTheme() {
  const { dataset } = document.documentElement;
  dataset.theme = dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", dataset.theme);
  } catch {
    // Storage blocked: the choice just won't be remembered.
  }
}

export default function Toolbar({ sound, onSoundChange }) {
  return (
    <div className="flex gap-1">
      <IconButton
        aria-label="Sound effects"
        aria-pressed={sound}
        title={sound ? "Turn sound off" : "Turn sound on"}
        onClick={() => onSoundChange(!sound)}
      >
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {sound ? (
          <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
        ) : (
          <path d="m16 9 6 6M22 9l-6 6" />
        )}
      </IconButton>
      <IconButton
        aria-label="Switch between light and dark theme"
        title="Switch theme"
        onClick={toggleTheme}
      >
        <path className="dark:hidden" d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z" />
        <g className="hidden dark:block">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
        </g>
      </IconButton>
    </div>
  );
}
