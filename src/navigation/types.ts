import { ExtractedReceipt } from '../types/expense';

export type RootTabParamList = {
  Home: undefined;
  Expenses: undefined;
  Insights: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  ReviewReceipt: {
    extracted: ExtractedReceipt;
  };
};
