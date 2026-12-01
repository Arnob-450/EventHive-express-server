export interface IEvent {
  title: string;
  description: string;
  category: "organizer";
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export type IUpdateEvent = Partial<IEvent>
