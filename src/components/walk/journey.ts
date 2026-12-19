import type { Hud } from "./engine";

const stories = [
  "I started farming in 2025. Here in the cabin, I think about how a grower could keep track of what’s ready for buyers.",
  "I went from building software for local businesses to leading operations at Yukta in December 2025. This school shows how our education work fits into a day.",
  "As Yukta’s co-founder and COO, I coordinate the people behind YAFE. Let’s follow a café order from the counter to the kitchen.",
];
const desk = [
  "My staff now handle daily work. A harvest record is one way to see what’s available before making a decision.",
  "My team worked on recording school sports results in Morang. Here, try a sample attendance register. You’ll see how a teacher could record a class in YEDU.",
  "A café order passes through several hands. Try putting together a sample ticket for the kitchen in YAFE.",
];
const names = [
  "Farm cabin",
  "School",
  "Café",
  "Fields",
  "Class 7A",
  "Class 7B",
  "Sports ground",
  "Bridge",
];

export function guideStep(hud: Hud, completed: number[], visited: number[]) {
  const { place, stage } = hud;
  const done = completed.includes(place);
  const next = [3, 0, 6, 1, 4, 5, 2, 7].find(
    (n) =>
      n !== place && (n < 3 ? !completed.includes(n) : !visited.includes(n)),
  );
  function onward(text: string, preferred?: number) {
    const target =
      preferred !== undefined && !visited.includes(preferred)
        ? preferred
        : next;
    return {
      title: names[place],
      text,
      button:
        target === undefined ? "Finish on map" : "Next · " + names[target],
      target: target ?? -2,
    };
  }
  if (stage === "leaving")
    return {
      title: "Heading outside",
      text: "We’ll stop on the path. From there you can walk around or choose a destination.",
      button: "",
      target: -1,
    };
  if (stage === "moving")
    return {
      title: "On the way",
      text: "Follow me through the entrance. We’ll stop in front of the computer.",
      button: "",
      target: -1,
    };
  if (stage === "approach")
    return {
      title: names[place],
      text: "You can explore freely. I’ll take you back to the entrance when you’re ready.",
      button: "Find the entrance",
      target: place,
    };
  if (stage === "door")
    return {
      title: names[place] + " · 1 / 3",
      text: stories[place],
      button: hud.action,
      target: -1,
    };
  if (stage === "enter")
    return {
      title: names[place] + " · 2 / 3",
      text: "The door is open. Walk forward or let me lead you to the desk.",
      button: "Follow me inside",
      target: -1,
    };
  if (stage === "lobby")
    return {
      title: names[place] + " · 2 / 3",
      text: "The computer is further inside. Walk toward the counter or jump straight to it.",
      button: "Go to the desk",
      target: 10 + place,
    };
  if (place === 3) {
    if (completed.includes(0))
      return onward(
        "You’ve logged a harvest. The same total is available at the farm desk.",
        0,
      );
    return {
      title: "The fields",
      text: "I started farming in 2025 to explore how technology could help local producers. Let’s log a sample harvest for the cabin.",
      button: "Record harvest",
      target: -1,
    };
  }
  if (place === 6)
    return onward(
      "From the pitch you can see the school entrance. Inside, I’ll show you how teachers can take attendance.",
      1,
    );
  if (place === 7)
    return onward(
      "I started IT consulting in 2024, helping local businesses present their products online. Across the bridge you can explore how that work connects to farming and software.",
    );
  if (place === 4)
    return onward(
      "This is the science classroom. Look across the hallway for the computers in Class 7B.",
      5,
    );
  if (place === 5 && !completed.includes(1))
    return {
      title: "Class 7B",
      text: "Try a sample YEDU register from a classroom computer. Change a student’s status and save the register.",
      button: "Try YEDU",
      target: -1,
    };
  if (place === 5)
    return onward(
      "You’ve seen the classroom and the attendance register. At Yukta I also work on handoffs between café staff.",
      2,
    );
  if (done)
    return onward(
      [
        "Your sample harvest is in the log. I use this example to show how growers can track available produce.",
        "Attendance saved. The classrooms show where those records begin.",
        "The sample kitchen ticket is ready. You’ve followed the order from the counter to the kitchen.",
      ][place],
      [6, 4, 7][place],
    );
  return {
    title: names[place] + " · 3 / 3",
    text: desk[place],
    button: hud.action || "Go to the desk",
    target: hud.action ? -1 : 10 + place,
  };
}

export function demoHint(i: number, saved: boolean, total: number) {
  if (saved)
    return "That’s recorded for this visit. Choose Back to walk and I’ll show you the next stop.";
  if (i === 0)
    return "Choose a weight with − or +, then select Record harvest.";
  if (i === 1)
    return "Tap Present or Absent to change a status, then save attendance.";
  return total
    ? "Check the total, then send this sample ticket to the kitchen."
    : "Use + to add a dish or drink to the order.";
}
