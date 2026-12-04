// Returns a positive integer ID, or null if the value isn't one
const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export { parseId };