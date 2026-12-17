// START menu > OBJECTIVE: one line saying what to do next and where, worked out from story flags.
MR.objective = () => {
  const f = MR.flag, B = (b) => MR.G.badges.includes(b), G = MR.G;
  if (G.follower && G.follower.id === "otzi") return "Lead Ötzi home. Cross the bridge back into the village and walk him to his family's house in the northwest corner.";
  if (!f("talked_mom") && !f("heard_prof") && !f("got_starter")) return "Go downstairs and talk to Mom.";
  if (!f("heard_prof") && !f("got_starter")) return "Head to Professor Almond's Rhode Island BioLab in Johnston.";
  if (!f("prof_saved")) return "Professor Almond went to Memorial Park, north of Johnston. Go find him!";
  if (!f("got_dex")) return "Go back to the BioLab and talk to Professor Almond.";
  if (!f("seen_qingyuan")) return "Touch the glowing roots of the great oak in Johnston to travel the fungal network to Qingyuan, China.";
  if (!f("met_lan_ying")) return "In Qingyuan, find Lan Ying. She works in the Herbal Pharmacy.";
  if (!B("badge_native")) {
    if (!f("swamp_intro")) return (G.nodes || []).includes("swamp") ? "In Cypress Landing, talk to the park ranger standing next to the node tree." : "Travel the fungal network to Cypress Landing, Florida.";
    if (!f("swamp_clear")) { const n = [0, 1, 2, 3, 4, 5].filter((i) => f("slog" + i)).length; return `Clear the invasive golden oyster logs around Cypress Landing (${n} of 6 cleared). The big log goes last.`; }
    return "The bunker door is open. Beat Leader Marisol in the Fruiting Tunnels at Cypress Landing.";
  }
  if (!B("badge_helix")) {
    if (!f("donut_clean")) return "Travel to Boston. Patients at Commonwealth General are sick from mold spores. Find the moldy building (try Duncan's Dough-Nuts).";
    if (!f("got_antifungal")) return "Tell the pharmacist at Commonwealth General Hospital the mold is cleaned up.";
    if (!f("boston_ready")) return "Give the antifungal medicine to both patients in the hospital beds.";
    if (!f("boston_tour")) return "The president of Genetitech wants to meet you. Visit Genetitech HQ in Boston.";
    return "Beat Dr. Vale in the Old T Tunnels. The subway entrance is in the middle of Boston.";
  }
  if (!B("badge_ember")) {
    if (!f("otzi_found")) return "Travel to Ötztal Village. Someone is lost in the woods across the stream, east of the bridge.";
    if (!f("otzi_home")) return "Lead Ötzi home to his family's house in the northwest corner of the village.";
    if (!f("alpine_story")) return "Talk to Ötzi's wife inside the house.";
    return "Beat Chief Arak in the Glacier Ice Tunnels at the top of the village.";
  }
  const extra = !f("tinder_done") ? (f("fire_kit") ? " (Optional: strike a spark in the Ember Temple behind Chief Arak.)" : " (Optional: ask Ötzi about his fire kit, then visit the Ember Temple behind Chief Arak.)") : "";
  if (!B("badge_balance")) return "Return to Qingyuan and beat Lan Ying at the bottom of the Mycelium Cellars." + extra;
  if (!f("cape_open")) return "With four badges, go to Cypress Landing and take the east gate to Cape Canaveral." + extra;
  if (!f("commander_ok")) return "Talk to the commander at Cape Canaveral." + extra;
  if (!f("moon_done") && G.map !== "moon" && !String(G.map).startsWith("m_")) return "Board the rocket at Launch Complex 39A and fly to the Moon!" + extra;
  if (!f("moon_done")) return "Explore the Moon base domes and find the source of the purple glow.";
  return "You saved the Moon base! Keep exploring, catching fungi and filling your MushDex." + extra;
};
