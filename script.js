const form = document.getElementById("itinerary-form");
const output = document.getElementById("itineraryOutput");
const mustDoInput = document.getElementById("mustDoInput");
const mustDoList = document.getElementById("mustDoList");
const addMustDoButton = document.getElementById("addMustDo");
const copyButton = document.getElementById("copyBtn");

const mustDos = [];

const parkLineup = [
  {
    name: "Magic Kingdom",
    highlights: {
      thrill: ["TRON Lightcycle / Run", "Space Mountain", "Big Thunder Mountain"],
      classic: ["Haunted Mansion", "Pirates of the Caribbean", "it’s a small world"],
      characters: ["Town Square Theater", "Princess Fairytale Hall"],
      shows: ["Festival of Fantasy Parade", "Happily Ever After"],
      food: ["Columbia Harbour House", "Jungle Navigation Co. Skipper Canteen"],
      kids: ["Dumbo the Flying Elephant", "Under the Sea ~ Journey of the Little Mermaid"],
    },
  },
  {
    name: "EPCOT",
    highlights: {
      thrill: ["Guardians of the Galaxy: Cosmic Rewind", "Test Track"],
      classic: ["Spaceship Earth", "Living with the Land"],
      characters: ["Anna & Elsa at Royal Sommerhus", "Joy at ImageWorks"],
      shows: ["Luminous: The Symphony of Us", "Voices of Liberty"],
      food: ["World Showcase tasting tour", "Space 220 Lounge"],
      kids: ["Frozen Ever After", "Remy’s Ratatouille Adventure"],
    },
  },
  {
    name: "Disney's Hollywood Studios",
    highlights: {
      thrill: ["Star Wars: Rise of the Resistance", "Rock 'n' Roller Coaster"],
      classic: ["Mickey & Minnie’s Runaway Railway", "Toy Story Mania"],
      characters: ["Galaxy’s Edge encounters", "Pixar character spots"],
      shows: ["Fantasmic!", "Indiana Jones Epic Stunt Spectacular"],
      food: ["Docking Bay 7", "The Hollywood Brown Derby"],
      kids: ["Alien Swirling Saucers", "Disney Junior Play and Dance"],
    },
  },
  {
    name: "Disney's Animal Kingdom",
    highlights: {
      thrill: ["Avatar Flight of Passage", "Expedition Everest"],
      classic: ["Kilimanjaro Safaris", "Na’vi River Journey"],
      characters: ["Mickey & Friends Adventurers Outpost", "Pocahontas"],
      shows: ["Festival of the Lion King", "Finding Nemo: The Big Blue... and Beyond"],
      food: ["Satu’li Canteen", "Nomad Lounge"],
      kids: ["The Boneyard", "TriceraTop Spin"],
    },
  },
];

const paceNotes = {
  relaxed: "Plan for late starts, longer meals, and midday hotel breaks.",
  balanced: "Mix morning priorities with afternoon downtime and evening shows.",
  fast: "Rope drop early, stack Lightning Lane selections, and stay for night spectaculars.",
};

const addMustDo = (text) => {
  const trimmed = text.trim();
  if (!trimmed) return;
  if (mustDos.includes(trimmed)) return;
  mustDos.push(trimmed);
  renderMustDos();
};

const removeMustDo = (text) => {
  const index = mustDos.indexOf(text);
  if (index === -1) return;
  mustDos.splice(index, 1);
  renderMustDos();
};

const renderMustDos = () => {
  mustDoList.innerHTML = "";
  mustDos.forEach((item) => {
    const li = document.createElement("li");
    li.className = "tag";
    const span = document.createElement("span");
    span.textContent = item;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "×";
    button.setAttribute("aria-label", `Remove ${item}`);
    button.addEventListener("click", () => removeMustDo(item));
    li.append(span, button);
    mustDoList.appendChild(li);
  });
};

addMustDoButton.addEventListener("click", () => {
  addMustDo(mustDoInput.value);
  mustDoInput.value = "";
  mustDoInput.focus();
});

mustDoInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addMustDo(mustDoInput.value);
    mustDoInput.value = "";
  }
});

const buildDayPlan = (park, interests, pace) => {
  const selections = interests.flatMap((interest) => park.highlights[interest] || []);
  const uniqueSelections = [...new Set(selections)].slice(0, pace === "relaxed" ? 4 : 6);

  const morning = uniqueSelections.slice(0, 2);
  const afternoon = uniqueSelections.slice(2, 4);
  const evening = uniqueSelections.slice(4);

  return {
    park: park.name,
    morning,
    afternoon,
    evening,
    dining: park.highlights.food,
  };
};

const buildSummary = (data) => `Custom itinerary for ${data.clientName} (${data.tripDates})`;

const buildItinerary = (formData) => {
  const interests = formData.getAll("interests");
  const parkDays = Number(formData.get("parkDays"));
  const pace = formData.get("pace");
  const plans = parkLineup.slice(0, parkDays).map((park) => buildDayPlan(park, interests, pace));

  output.innerHTML = "";

  const summary = document.createElement("div");
  summary.className = "summary-block";
  summary.innerHTML = `
    <strong>${buildSummary({
      clientName: formData.get("clientName"),
      tripDates: formData.get("tripDates"),
    })}</strong>
    <p>Party of ${formData.get("partySize")} · ${paceNotes[pace]}</p>
    <p><strong>Must-do priorities:</strong> ${mustDos.length ? mustDos.join(", ") : "None listed"}</p>
    <p><strong>Notes:</strong> ${formData.get("notes") || "No special notes added."}</p>
  `;

  output.appendChild(summary);

  plans.forEach((plan, index) => {
    const card = document.createElement("div");
    card.className = "day-card";
    card.innerHTML = `
      <h3>Day ${index + 1}: ${plan.park}</h3>
      <p><strong>Morning focus:</strong> ${plan.morning.join(", ") || "Flexible start"}</p>
      <p><strong>Afternoon plan:</strong> ${plan.afternoon.join(", ") || "Explore with breaks"}</p>
      <p><strong>Evening & shows:</strong> ${plan.evening.join(", ") || "Nighttime spectacular"}</p>
      <p><strong>Dining ideas:</strong> ${plan.dining.join(" · ")}</p>
    `;

    output.appendChild(card);
  });
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  buildItinerary(formData);
});

copyButton.addEventListener("click", async () => {
  const text = output.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copyButton.textContent = "Copied!";
    setTimeout(() => {
      copyButton.textContent = "Copy summary";
    }, 1500);
  } catch (error) {
    copyButton.textContent = "Copy failed";
    setTimeout(() => {
      copyButton.textContent = "Copy summary";
    }, 1500);
  }
});
