import { range } from '../../utils/utils';

export const BOARD_LENGTH = 8;

export const X_AXIS_VALUES = 'A B C D E F G H'.split(' ');
export const Y_AXIS_VALUES: number[] = range(1, BOARD_LENGTH);
