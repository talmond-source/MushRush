module.exports = async ({ pg, shot, press, wait, G }) => {
  await wait(1500); await shot("title");
  await press("Enter"); await wait(400); await shot("title_menu");
};
