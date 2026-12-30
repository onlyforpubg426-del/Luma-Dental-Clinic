import { useRef } from "react";

function onBackdrop(event) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } =
    event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < left ||
    event.clientX > right ||
    event.clientY < top ||
    event.clientY > bottom
  );
}

// Native dialogs handle Escape, focus containment and return to the opener.
// Require both ends of a click on the backdrop so selecting text is safe.
export default function Dialog({ ref, onClose, ...props }) {
  const startedOutside = useRef(false);
  return (
    <dialog
      ref={ref}
      {...props}
      onPointerDownCapture={(event) => {
        startedOutside.current =
          event.isPrimary && event.button === 0 && onBackdrop(event);
      }}
      onPointerCancel={() => {
        startedOutside.current = false;
      }}
      onClick={(event) => {
        if (startedOutside.current && onBackdrop(event))
          event.currentTarget.close();
        startedOutside.current = false;
      }}
      onClose={(event) => {
        startedOutside.current = false;
        // A close event can arrive after a rapid reopen.
        if (!event.currentTarget.open) onClose?.(event);
      }}
    />
  );
}
