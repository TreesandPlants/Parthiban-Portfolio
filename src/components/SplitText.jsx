
function SplitText({ text, className = "", startIndex = 0 }) {
  return (
    <p className={className} aria-label={text}>
      {Array.from(text).map((char, index) => (
        <span
          key={`${startIndex}-${index}`}
          className="ch"
          aria-hidden="true"
          style={{ "--i": startIndex + index }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </p>
  );
}

export default SplitText;