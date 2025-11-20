/**
 * If you are not familiar with React Navigation, refer to the "Fundamentals" guide:
 * https://reactnavigation.org/docs/getting-started
 *
 */

import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React, { useEffect, useRef } from "react";
import Colors from "../constants/Colors";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import Welcome from "../screens/WelcomeScreen";
import Feather from "react-native-vector-icons/Feather";

import { RootStackParamList } from "../types";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Profile from "../screens/Profile/Profile";
import Spacing from "../constants/Spacing";
import OfferList from "../screens/Offer/OffeList";
import EditProfile from "../screens/Profile/EditProfile";
import OfferDetails from "../screens/Offer/Offerdetails";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Dash from "../screens/Dash/Dashboard";
import * as Animatable from "react-native-animatable";
import Font from "../constants/Font";
import Jakpot from "../screens/Jakpot";
import Application from "../screens/Application/Application";
import CooptationList from "../screens/Cooptation/CooptationList";
import CooptationDetails from "../screens/Cooptation/CooptationDetails";
import Other from "../screens/Others/Other";
import Status from "../screens/Status/Status";
import Cra from "../screens/CRA/Cra";
import NDF from "../screens/NDF/NDF";
import ForgotPass from "../screens/ForgotPass";
import ComptRes from "../screens/ComptRes/ComptRes";
import Ihebbbb from "../screens/Application copy/ihebbbb";

const screenHeight = Dimensions.get("window").height;

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
  },
};

export default function Navigation() {
  return (
    <NavigationContainer theme={theme}>
      <RootNavigator />
    </NavigationContainer>
  );
}

const Stack = createNativeStackNavigator<RootStackParamList>();

const TabArr = [
  {
    route: "Offer",
    label: "Offer",
    icon: "box",
    component: OfferList,
  },
  {
    route: "Dash",
    label: "Dash",
    icon: "home",
    component: Dash,
  },
  {
    route: "Others",
    label: "Others",
    icon: "menu",
    component: Other,
  },
];

const Tab = createBottomTabNavigator();

const animate1 = {
  0: { scale: 0.5, translateY: 7 },
  0.92: { translateY: -34 },
  1: { scale: 1.2, translateY: -24 },
};
const animate2 = {
  0: { scale: 1.2, translateY: -24 },
  1: { scale: 1, translateY: 7 },
};

const circle1 = {
  0: { scale: 0 },
  1: { scale: 1 },
};
const circle2 = { 
  0: { scale: 1 }, 
  1: { scale: 0 } 
};

const TabButton = (props) => {
  const { item, onPress, accessibilityState } = props;
  const focused = accessibilityState.selected;
  const viewRef = useRef(null);
  const circleRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    if (focused) {
      viewRef.current?.animate(animate1);
      circleRef.current?.animate(circle1);
      textRef.current?.transitionTo({ scale: 1 });
    } else {
      viewRef.current?.animate(animate2);
      circleRef.current?.animate(circle2);
      textRef.current?.transitionTo({ scale: 0 });
    }
  }, [focused]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={1}
      style={styles.container}
    >
      <Animatable.View ref={viewRef} duration={500} style={styles.container}>
        <View style={styles.btn}>
          <Animatable.View ref={circleRef} style={styles.circle} />
          <Feather
            name={item.icon}
            size={24}
            color={focused ? Colors.white : Colors.primary}
          />
        </View>
        <Animatable.Text ref={textRef} style={styles.text}>
          {item.label}
        </Animatable.Text>
      </Animatable.View>
    </TouchableOpacity>
  );
};

function AnimTab1() {
  return (
    <Tab.Navigator
      initialRouteName="Dash"
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      {TabArr.map((item, index) => {
        return (
          <Tab.Screen
            key={index}
            name={item.route}
            component={item.component}
            options={{
              tabBarShowLabel: false,
              tabBarButton: (props) => <TabButton {...props} item={item} />,
            }}
          />
        );
      })}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tabBar: {
    height: 80,
    position: "absolute",
    borderTopLeftRadius: Spacing,
    borderTopRightRadius: Spacing,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "stretch",
    paddingTop: screenHeight > 800 ? Spacing * 1 : 0,
  },
  btn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 4,
    borderColor: Colors.white,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  circle: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: 25,
  },
  text: {
    fontSize: 13,
    textAlign: "center",
    fontFamily: Font["poppins-semiBold"],
    color: Colors.white,
  },
});

function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "fade_from_bottom",
      }}
    >
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPass" component={ForgotPass} />
      {/* <Stack.Screen name="Ihebbbb" component={Ihebbbb} /> */}
      <Stack.Screen name="EditProfile" component={EditProfile} />
      <Stack.Screen name="ScreenNavigator" component={AnimTab1} />
      <Stack.Screen name="OfferDetail" component={OfferDetails} />
      <Stack.Screen name="CooptationDetail" component={CooptationDetails} />
      <Stack.Screen name="Profile" component={Profile} />
      <Stack.Screen name="Jakpot" component={Jakpot} />
      <Stack.Screen name="Cooptation" component={CooptationList} />
      <Stack.Screen name="Application" component={Application} />
      <Stack.Screen name="Status" component={Status} />
      <Stack.Screen name="ComptRes" component={ComptRes} />
      <Stack.Screen name="Cra" component={Cra} />
      <Stack.Screen name="NDF" component={NDF} />
    </Stack.Navigator>
  );
}