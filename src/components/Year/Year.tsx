import { useEffect, useState } from "react";
import styles from "./styles.module.scss";

function Year() {
  const [selectedYear, setSelectedYear] = useState<number>(2025);

  useEffect(() => {
    console.log(`selected year is ${selectedYear}`);
  }, [selectedYear]);

  const handleChangeYear = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedYear(parseInt(event.target.value));
  };
  const years = Array.from(
    { length: 5 },
    (_, indx) => new Date().getFullYear() - indx,
  );
  return (
    <select
      name="year"
      defaultValue={selectedYear}
      className={styles.select}
      // value={selectedYear ?? ""}
      onChange={handleChangeYear}
    >
      {years.map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
    </select>
  );
}

Year.propTypes = {};

export default Year;
