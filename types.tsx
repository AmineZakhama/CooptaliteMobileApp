/**
 * Learn more about using TypeScript with React Navigation:
 * https://reactnavigation.org/docs/typescript/
 */

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Profile from "./screens/Profile/Profile";

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

export type RootStackParamList = {
  Ihebbbb:undefined;
  Welcome: undefined;
  Offer: undefined;
  Cooptation: undefined;
  Dash: undefined;
  NDF: undefined;
  Cra: undefined;
  Other: undefined;
  Status: undefined;
  Login: undefined;
  Register: undefined;
  Profile: undefined;
  ScreenNavigator: undefined;
  EditProfile: undefined;
  OfferDetail: undefined;
  CooptationDetail: undefined;
  Jakpot: undefined;
  Application: undefined;
  ForgotPass: undefined;
  ComptRes: undefined;
};

export type RootStackScreenProps<Screen extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, Screen>;
