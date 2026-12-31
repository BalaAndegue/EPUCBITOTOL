import { useState } from 'react';
import { usePathname } from 'next/navigation';

/** Comme useState, mais la valeur repart à faux dès que le visiteur change de page. */
export function usePageState() {
  const pathname = usePathname();
  const [page, setPage] = useState(pathname);
  const [value, setValue] = useState(false);

  if (page !== pathname) {
    setPage(pathname);
    setValue(false);
  }

  return [value, setValue] as const;
}
