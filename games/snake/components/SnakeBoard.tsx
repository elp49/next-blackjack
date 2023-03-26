import { CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import styles from '../../../styles/snake.module.css';
import { KeyConstants } from '../../../utils/keys';
import { getRandomInt, isDefined, log, range } from '../../../utils/utils';

const CELLS_PER_ROW = 24;
const CELL_LENGTH_PERCENTAGE = 100 / CELLS_PER_ROW;

const FOOD_LENGTH_PERCENTAGE = CELL_LENGTH_PERCENTAGE / 2;
const FOOD_POSITION_MIN = 5;
const FOOD_POSITION_MAX = CELLS_PER_ROW * 2 - (FOOD_POSITION_MIN + 1);

const MAX_FOOD_COUNT = 10;

var intervalCount: number = 0;

type SnakeBoardProps = {
  isDebugMode?: boolean;
};

function SnakeBoard({ isDebugMode }: SnakeBoardProps): JSX.Element {
  const boardRef = useRef<HTMLDivElement>();
  const headRef = useRef<HTMLDivElement>();
  // const tailRef = useRef<HTMLDivElement>();
  // const foodRef = useRef<HTMLDivElement>();
  const [tailCount, setTailCount] = useState<number>(0);
  const incrementTailCount = useCallback(() => setTailCount(tailCount + 1), [tailCount]);

  const [boardLength, setBoardLength] = useState<number>(0);
  const [currentKey, setCurrentKey] = useState<string>('');
  const [headTop, setHeadTop] = useState<number>(0);
  const [headLeft, setHeadLeft] = useState<number>(0);
  const [tailTop, setTailTop] = useState<number>(0);
  const [tailLeft, setTailLeft] = useState<number>(-50);
  const [speedVariant, setSpeedVariant] = useState<number>(4);
  const [transitionDuration, setTransitionDuration] = useState<number>(4000);

  type FoodPosition = {
    x: number;
    y: number;
  };
  const [food, setFood] = useState<FoodPosition[]>();
  const pushFood = (p: FoodPosition): void => setFood([...food, p]);
  const popFood = useCallback(
    (index?: number): FoodPosition => {
      let p: FoodPosition;
      if (index) {
        p = food.splice(index, 1)[0];
      } else {
        p = food.pop();
      }
      setFood([...food]);
      return p;
    },
    [food]
  );

  const queue: TailInstruction[] = [];

  type TailInstruction = {
    goToTop: string;
    goToLeft: string;
    duration: number;
  };

  const actionXMap = {
    ArrowLeft: 0,
    ArrowRight: 100 - CELL_LENGTH_PERCENTAGE,
  };
  const actionYMap = {
    ArrowDown: 100 - CELL_LENGTH_PERCENTAGE,
    ArrowUp: 0,
  };
  function handleKeyPress(e: KeyboardEvent) {
    if (KeyConstants.ArrowKeys.includes(e.key)) {
      log('\n\n\n');
      e.preventDefault();

      let newHeadTop: number;
      let newHeadLeft: number;
      let distanceToTravel: number;

      let newTailTop: number;
      let newTailLeft: number;
      let tailDistance: number;

      const actionX: number = actionXMap[e.key];
      const actionY: number = actionYMap[e.key];
      const headRect = headRef.current.getBoundingClientRect();
      const boardRect = boardRef.current.getBoundingClientRect();

      const positionLength = boardRect.height * ((100 - CELL_LENGTH_PERCENTAGE) / 100);
      const distBoardToHeadTop = headRect.top - boardRect.top;
      const distBoardToHeadLeft = headRect.left - boardRect.left;
      // log(`positionLength= ${positionLength}`);
      // log(`distFromBoardTop= ${distFromBoardTop}`);
      // log(`distFromBoardLeft= ${distFromBoardLeft}`);

      const currentHeadTop = (distBoardToHeadTop / boardRect.height) * 100;
      const currentHeadLeft = (distBoardToHeadLeft / boardRect.height) * 100;

      // log(` ** KeyConstants.Left=${KeyConstants.Left}`);
      // log(` **             e.key=${e.key}`);
      // log(` **           actionX=${actionX}`);
      // log(` **           actionY=${actionY}`);
      //left/right
      if (isDefined(actionX)) {
        if (e.key === KeyConstants.Left) {
          distanceToTravel = distBoardToHeadLeft;
          newTailLeft = 75;
        } else {
          log(` ** KeyConstants.RIGHT`);
          distanceToTravel = positionLength - distBoardToHeadLeft;
          newTailLeft = -75;
        }

        newHeadTop = currentHeadTop;
        newHeadLeft = actionX;

        newTailTop = 0;
      }

      //up/down
      else {
        if (e.key === KeyConstants.Up) {
          distanceToTravel = distBoardToHeadTop;
          // log('\n\n\n');
          // log(` ** distFromBoardTop= ${distFromBoardTop}`);
          // log(` ** distanceToTravel= ${distanceToTravel}`);
          newTailTop = 75;
        } else {
          distanceToTravel = positionLength - distBoardToHeadTop;
          newTailTop = -75;
        }

        newHeadTop = actionY;
        newHeadLeft = currentHeadLeft;

        newTailLeft = 0;
      }

      // log('/* ************************************************ |');
      // log(`/*                     ${e.key}                   |`);
      // log('/* ________________________________________________ |');
      // log(`current headRef  left: ${headRef.current.style.left}`);
      // log(`current headRect left: ${distFromBoardLeft}`);
      // log(`current headRect left: ${(distFromBoardLeft / positionLength) * 100}%`);
      // log(`== transitionDuration: ${distanceToTravel * speedVariant} ==`);

      const headTransitionDuration = `${(distanceToTravel / positionLength) * speedVariant * 1000}ms`;
      log(`top: ${newHeadTop}%,  left: ${newHeadLeft}%       -   transitionDuration: ${headTransitionDuration}`);
      headRef.current.style.top = `${newHeadTop}%`;
      headRef.current.style.left = `${newHeadLeft}%`;
      headRef.current.style.transitionDuration = headTransitionDuration;
      // setTransitionDuration(distanceToTravel * speedVariant * 1000);
      // setHeadTop(newHeadTop);
      // setHeadLeft(newHeadLeft);

      setTailTop(newTailTop);
      setTailLeft(newTailLeft);
      // tailDistance = boardRect.height * (CELL_LENGTH_PERCENTAGE / 100) * 2;
      // const instruction: TailInstruction = {
      //   goToTop: newTailTop,
      //   goToLeft: newTailLeft,
      //   duration: (tailDistance / positionLength) * speedVariant * 1000,
      // };
      // const instruction2: TailInstruction = {
      //   goToTop: newHeadTop,
      //   goToLeft: newHeadLeft,
      //   duration: (distanceToTravel / positionLength) * speedVariant * 1000,
      // };

      // empty queue
      //   if (queue.length === 0) {
      //     // set new current instructions now
      //     tailRef.current.style.top = instruction.goToTop;
      //     tailRef.current.style.left = instruction.goToLeft;
      //     tailRef.current.style.transitionDuration = `${instruction.duration}ms`;
      //     log(`tail duration: ${instruction.duration}`);

      //     const changeDirection = () => {
      //       if (queue.length > 0) {
      //         const next = queue.shift();

      //         tailRef.current.style.top = next.goToTop;
      //         tailRef.current.style.left = next.goToLeft;
      //         tailRef.current.style.transitionDuration = `${next.duration}ms`;
      //         log(`queued tail duration: ${next.duration}`);

      //         setTimeout(changeDirection, next.duration);
      //       }
      //     };

      //     setTimeout(changeDirection, instruction.duration);
      //   }

      //   // queue new instructions
      //   else {
      //     queue[queue.length - 1] = instruction;
      //     // queue.push(instruction);
      //   }

      //   // queue follow-up
      //   queue.push(instruction2);
    }
  }

  useEffect(() => {
    log('/* ************************************************ |');
    log('/*                                                  |');
    log('/*         useEffect(() => { }, []);                |');
    log('/*                                                  |');
    log('/* ________________________________________________ |');

    // initialize food in random positions
    let initialFood: FoodPosition[] = [];
    for (let i = 0; i < 3; i++) {
      const p = getRandomFoodPosition(initialFood);
      initialFood.push(p);
    }
    setFood(initialFood);

    const initBoardLength = () => setBoardLength(boardRef.current.clientHeight);
    window.addEventListener('resize', initBoardLength);
    document.addEventListener('keydown', handleKeyPress);

    return () => {
      window.removeEventListener('resize', initBoardLength);
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, []);

  const getRandomFoodPosition = useCallback(
    (positions?: FoodPosition[]): FoodPosition => {
      let x: number;
      let y: number;

      const foodPos = positions ? positions : food;
      // get unique food position
      do {
        x = getRandomInt(FOOD_POSITION_MIN, FOOD_POSITION_MAX);
        y = getRandomInt(FOOD_POSITION_MIN, FOOD_POSITION_MAX);
      } while (foodPos.some((p) => p.x === x && p.y === y));

      return { x, y };
    },
    [food]
  );

  const addFood = useCallback(() => {
    if (food.length < MAX_FOOD_COUNT) {
      const p = getRandomFoodPosition();
      setFood([...food, p]);
      intervalCount++;
      // log(`adding food.  food.length=${food.length}  MAX_FOOD_COUNT=${MAX_FOOD_COUNT}`);
      // log(`p: {x:${p.x}, y${p.y}}`);
    }
    // else log(`nevermind...`);
  }, [food, getRandomFoodPosition]);

  const checkPosition = useCallback(() => {
    const headRect = headRef.current.getBoundingClientRect();
    const top = headRect.top;
    const left = headRect.left;

    log(`checking positions`);
    for (let i = 0; i < food.length; i++) {
      const { x, y } = food[i];
      log(`x:${x}`);
      log(`top:${top}`);
      log(`y:${y}`);
      log(`left:${left}`);
      if (x >= top && x <= top + CELL_LENGTH_PERCENTAGE && y >= left && y <= left + CELL_LENGTH_PERCENTAGE) {
        const p = popFood(i);

        incrementTailCount();
        break;
      }
    }
  }, [food, incrementTailCount, popFood]);

  useEffect(() => {
    const addFoodInterval = setInterval(addFood, 3000);
    const checkPositionInterval = setInterval(checkPosition, 9500);
    return () => {
      clearInterval(addFoodInterval);
      clearInterval(checkPositionInterval);
    };
  }, [addFood, checkPosition]);

  const cellLengthStyle: CSSProperties = {
    height: `${CELL_LENGTH_PERCENTAGE}%`,
    width: `${CELL_LENGTH_PERCENTAGE}%`,
  };

  const foodLengthStyle: CSSProperties = {
    height: `${FOOD_LENGTH_PERCENTAGE}%`,
    width: `${FOOD_LENGTH_PERCENTAGE}%`,
  };

  const tailRecursiveRender = (remainingTails: number) => {
    if (remainingTails > 1)
      return (
        <div className={styles.body}>
          <div
            className={styles.tail}
            style={{
              top: `${tailTop}%`,
              left: `${tailLeft}%`,
              backgroundColor: 'rgb(255, 130, 34)',
            }}
          >
            {tailRecursiveRender(remainingTails - 1)}
          </div>
        </div>
      );
    else
      return (
        <div className={styles.body}>
          <div
            className={styles.tail}
            style={{
              top: `${tailTop}%`,
              left: `${tailLeft}%`,
              backgroundColor: 'rgb(255, 130, 34)',
            }}
          ></div>
        </div>
      );
  };

  return (
    <div id="board" className={styles.board}>
      <div className={`row ${styles.innerBoard}`} style={{ flexWrap: 'wrap' }} ref={boardRef}>
        {range(0, CELLS_PER_ROW * CELLS_PER_ROW).map((i) => {
          const isLightSquare = ((i / CELLS_PER_ROW) | 0) % 2 === 0 ? i % 2 == 0 : i % 2 === 1;
          // CELLS_PER_ROW % 2 === 0 ? ((i / CELLS_PER_ROW) | 0) % 2 === 0 && i % 2 === 0 : i % 2 === 0;
          return (
            <div
              key={`cell-${i}`}
              // className={styles.cell}
              style={{
                ...cellLengthStyle,
                backgroundColor: `${isLightSquare ? 'grey' : 'darkgray'}`,
              }}
            ></div>
          );
        })}
        <div
          className={styles.head}
          style={{
            ...cellLengthStyle,
            top: headTop,
            left: headLeft,
            transitionDuration: `${transitionDuration}ms`,
          }}
          ref={headRef}
        >
          {tailCount > 0 && tailRecursiveRender(tailCount)}
        </div>
        {food &&
          food.map(({ x, y }, i) => (
            <div
              key={`food${i}`}
              className={styles.food}
              style={{
                ...foodLengthStyle,
                top: `${FOOD_LENGTH_PERCENTAGE * y}%`,
                left: `${FOOD_LENGTH_PERCENTAGE * x}%`,
              }}
            ></div>
          ))}
      </div>
    </div>
  );
}

export default SnakeBoard;
