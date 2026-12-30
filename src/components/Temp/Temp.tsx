import type { RootState } from "@/store";
import { normParamsSelector } from "@/store/slices/periodSelectors";
import { useSelector } from "react-redux";

const Temp = () => {
  // console.log("mounted");

  const selector = useSelector((s: RootState) => normParamsSelector(s, 2024));
  if (selector?.length === 0) {
    return;
  }
  console.log(selector);

  const handleClick = () => {
    console.log(selector);

    return selector;
  };

  return (
    <div>
      <h3>Parameters</h3>
      <button onClick={handleClick}>fetch</button>
      <ul>
        {/* {selector &&
          selector.map((item) => (
            <li key={item.sum}>{JSON.stringify(item)}</li>
          ))} */}
      </ul>
    </div>
  );
};

export default Temp;
