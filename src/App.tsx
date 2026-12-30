import { Year } from "@/components/Year";
import "./App.scss";
import Temp from "./components/Temp/Temp";

function App() {
  // const dispatch = useDispatch<AppDispatch>();
  // useEffect(() => {
  //   dispatch(getYears("http://localhost:8000/times/year/pair/2024"));
  // }, [dispatch]);
  return (
    <>
      <Year />
      <Temp />
    </>
  );
}

export default App;
