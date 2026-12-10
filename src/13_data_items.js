// Items. kind: catch | heal | status | revive | key
MR.ITEMS = {
  paper_bag:   { name: "Paper Bag",     kind: "catch", rate: 1,   price: 200,  desc: "A forager's paper bag. Catches wild mushrooms." },
  wax_bag:     { name: "Wax Bag",       kind: "catch", rate: 1.5, price: 600,  desc: "A wax-paper bag that keeps specimens fresh. Better catch rate." },
  wicker:      { name: "Wicker Basket", kind: "catch", rate: 2,   price: 1200, desc: "A classic foraging basket. Lets spores fall as you walk. Great catch rate." },
  spore_jar:   { name: "Spore Jar",     kind: "catch", rate: 255, price: 0,    desc: "A sterile lab jar. Never fails." },
  trail_mix:   { name: "Trail Mix",     kind: "heal", amount: 20,  price: 300,  desc: "Restores 20 HP." },
  energy_bar:  { name: "Energy Bar",    kind: "heal", amount: 60,  price: 700,  desc: "Restores 60 HP." },
  first_aid:   { name: "First Aid Kit", kind: "heal", amount: 9999, price: 2500, desc: "Fully restores HP." },
  antidote:    { name: "Antidote",      kind: "status", cures: ["PSN", "TOX"], price: 100, desc: "Cures poison." },
  mister:      { name: "Mister",        kind: "status", cures: ["DRY"], price: 250, desc: "A spray bottle. Cures a dried-out mushroom." },
  wake_bell:   { name: "Wake Bell",     kind: "status", cures: ["SLP"], price: 250, desc: "Wakes a sleeping mushroom." },
  warm_pack:   { name: "Hand Warmer",   kind: "status", cures: ["FRZ"], price: 250, desc: "Thaws a frozen mushroom." },
  stim:        { name: "Muscle Rub",    kind: "status", cures: ["PAR"], price: 200, desc: "Cures paralysis." },
  field_kit:   { name: "Field Kit",     kind: "status", cures: ["PSN", "TOX", "DRY", "SLP", "FRZ", "PAR"], price: 600, desc: "Cures any status problem." },
  exp_share:   { name: "Exp. Share",    kind: "key", price: 0, desc: "Shares battle Exp. with your whole team. Everyone gets the full amount. USE to switch it on or off." },
  dad_hms:     { name: "Dad's HM Set",  kind: "key", price: 0, desc: "Three of Dad's secret field techniques. Any mushroom can learn them, and the set never runs out." },
  rain_drop:   { name: "Rain Drop",     kind: "revive", frac: 0.5, price: 1500, desc: "Revives a wilted mushroom to half HP. Fungi bounce back with water!" },
};
for (const [id, it] of Object.entries(MR.ITEMS)) it.id = id;
MR.CATCH_ITEMS = Object.keys(MR.ITEMS).filter((k) => MR.ITEMS[k].kind === "catch");

// Mom's secret gift makes these never run out. Higher-tier bags (Wax, Wicker) still have to be bought at marts.
MR.UNLIMITED_ITEMS = ["paper_bag", "trail_mix"];
MR.isUnlimited = (id) => !!(MR.G && MR.G.flags.mom_gift && MR.UNLIMITED_ITEMS.includes(id));
MR.itemCount = (id) => (MR.isUnlimited(id) ? "Unlimited" : "×" + (MR.G.bag[id] || 0));
MR.DAD_HMS = ["haunted_spores", "hyphae_hammer", "biosynthesis"];
MR.expShareOn = () => !!(MR.G && MR.G.bag.exp_share && !MR.G.flags.exp_share_off);
