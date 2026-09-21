export function makeFilterHandler(
  setFilter: (value: string) => void,
  setPage?: (page: number) => void,
) {
  return (e: { target: { value: string } }) => {
    setFilter(e.target.value);
    setPage?.(1);
  };
}

export function makeSelectValueHandler(
  setValue: (value: string) => void,
  setPage?: (page: number) => void,
) {
  return (value: string) => {
    setValue(value);
    setPage?.(1);
  };
}
