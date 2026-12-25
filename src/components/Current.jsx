/** Decorative curves sit behind the content and move independently of the text. */
export default function Current({flip=false}) {
  return (
    <div className={"current" + (flip ? " reverseFlow" : "")} aria-hidden="true">
      <svg viewBox="0 0 1440 400" preserveAspectRatio="none">
        <path fill="currentColor" opacity=".11" stroke="none" d="M-30 105C535 655 822-208 1490 168V400H-30Z"/>
        <path fill="currentColor" opacity=".16" stroke="none" d="M-30 296C453-9 1037 538 1490 57V400H-30Z"/>
        {Array.from({length:15},(_,i) => (
          <path key={i} opacity={.26+i*.024} d={`M-30 ${102+i*8}C445 ${686-i*28} 896 ${-201+i*36} 1490 ${148-i*6}`}/>
        ))}
      </svg>
      <i/><i/><i/>
    </div>
  );
}
