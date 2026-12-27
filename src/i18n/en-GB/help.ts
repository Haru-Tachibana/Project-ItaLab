import type { Strings } from "../types";

export const helpText: Strings["help"] = {
  intro: "Click a question to see the answer.",
  sections: [
    {
      title: "Getting started",
      items: [
        {
          question: "Where do I begin?",
          answer:
            "Choose a bag, then its colours, a layout and your pictures. You can jump between the steps at the top at any time, and nothing you have done is lost.",
        },
        {
          question: "How do the three layout modes differ?",
          answer:
            "Ready-made layouts have fixed positions: just add your pictures. In Freestyle you drag, turn and overlap each piece yourself. Full picture uses one image to cover the whole window. Switching modes never loses what you have arranged.",
        },
        {
          question: "Is switching to landscape the same as rotating?",
          answer:
            "No. Switching between portrait and landscape changes the frame, and the picture stays upright. Rotating turns the whole item, picture included.",
        },
      ],
    },
    {
      title: "Sizes",
      items: [
        {
          question: "Is the merch shown at its real size?",
          answer:
            "Yes. The window and the merch are both measured in millimetres. Products vary slightly between makers, so do measure the real thing before you buy.",
        },
        {
          question: "Why do some bags say “approx.”?",
          answer: "Their outer sizes are estimated from photos. The window sizes are not affected.",
        },
        {
          question: "A layout says “edges overlap”. Will everything fit?",
          answer:
            "Yes. The pieces just cover each other’s edges a little, as in many real ita bags.",
        },
      ],
    },
    {
      title: "Pictures",
      items: [
        {
          question: "Are my pictures uploaded anywhere?",
          answer: "No. They stay in your browser.",
        },
        {
          question: "Why can I not add my picture?",
          answer:
            "JPG, PNG and WebP work, up to 40 MB each. HEIC photos from an iPhone need converting to JPG first.",
        },
      ],
    },
    {
      title: "Saving and backups",
      items: [
        {
          question: "Do I need to save?",
          answer:
            "The bag you are working on is kept as a draft and will be there next time. To keep several, click “Save to my designs”.",
        },
        {
          question: "Will my designs be there on a new phone or computer?",
          answer:
            "Not by themselves. Click “Save backup” on the Save page, move the file to the new device, then click “Open backup” in My designs.",
        },
        {
          question: "Can designs disappear?",
          answer:
            "Clearing your browser data deletes them, and private windows forget them when closed. Safari may also clear sites you have not opened for a long time. Keep a backup of the ones you love.",
        },
      ],
    },
  ],
  keysTitle: "Shortcuts and gestures",
  keys: [
    { keys: "Ctrl / Command + Z", action: "Undo. Add Shift to redo" },
    { keys: "Arrow keys", action: "Click the canvas first, then move the selected item by 1 mm" },
    { keys: "Delete", action: "Remove the selected item (Freestyle)" },
    { keys: "+ and -", action: "Zoom the whole bag in and out. Press 0 to see all of it" },
    { keys: "Pinch", action: "Zoom in and out. Drag to look around once zoomed in" },
    { keys: "Ctrl / Command + scroll", action: "Zoom with a mouse" },
  ],
};
