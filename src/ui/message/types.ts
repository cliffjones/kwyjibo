export type ShowMessageDetail = {
  text: string;
  alert?: boolean;
};

export type MessageData = ShowMessageDetail & { id: number };
