// Shared by the About page (2.4) and the homepage (2.3). Spec wording (Sections 1 & 2 §2.7) —
// NEEDS CLIENT VALIDATION against actual operations before launch (Q-2.3-2, Q-2.4-3).
export type DifferentiatorIcon = "lightbulb" | "clipboard" | "workflow" | "scan";

export const differentiators = {
  eyebrow: "The ExpoSphere Difference.",
  heading: "Why Choose ExpoSphere?",
  statement:
    "Every successful event begins with understanding the vision behind it. We believe in thoughtful planning, creative thinking and bringing every detail together to create meaningful experiences.",
  items: [
    { title: "Creative Thinking", description: "Turning ideas into engaging event concepts.", icon: "lightbulb" },
    { title: "Thoughtful Planning", description: "Preparing details, timelines and requirements.", icon: "clipboard" },
    { title: "Seamless Coordination", description: "Coordinating people, teams, vendors and event elements.", icon: "workflow" },
    { title: "Attention to Detail", description: "Considering the details that shape the overall experience.", icon: "scan" },
  ] satisfies { title: string; description: string; icon: DifferentiatorIcon }[],
} as const;

export type Step = { title: string; description: string };

// Our Approach: four stages from the spec, needs validation that they reflect actual operations.
export const approachSteps: readonly Step[] = [
  { title: "Understand", description: "Objectives, audience, expectations and requirements." },
  { title: "Conceptualize", description: "A concept and plan aligned with the brief." },
  { title: "Plan & Coordinate", description: "Confirmed resources, logistics and execution requirements." },
  { title: "Execute", description: "Delivery according to the agreed plan." },
];
