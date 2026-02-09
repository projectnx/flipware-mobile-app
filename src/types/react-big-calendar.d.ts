declare module 'react-big-calendar' {
  import { ComponentType } from 'react';
  
  export interface Event {
    title: string;
    start: Date;
    end: Date;
    [key: string]: any;
  }

  export interface CalendarProps {
    localizer: any;
    events: Event[];
    startAccessor: string;
    endAccessor: string;
    style?: React.CSSProperties;
    className?: string;
    selectable?: boolean;
    onSelectEvent?: (event: Event) => void;
    onSelectSlot?: (slotInfo: any) => void;
    eventPropGetter?: (event: Event) => { style?: React.CSSProperties };
    components?: any;
  }

  export const Calendar: ComponentType<CalendarProps>;
  export function dateFnsLocalizer(config: any): any;
}