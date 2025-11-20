import {
  Dimensions,
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import Spacing from "../constants/Spacing";
import FontSize from "../constants/FontSize";
import Colors from "../constants/Colors";
import Font from "../constants/Font";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import { isEmpty, isNil } from "lodash";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator } from "react-native-paper";
import * as SecureStore from "expo-secure-store";
import { useToast } from "react-native-toast-notifications";

const { height } = Dimensions.get("window");

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

const WelcomeScreen: React.FC<Props> = ({ navigation: { navigate } }) => {
  const [userData, setuserData] = useState<any>("");
  const toast = useToast();

  useEffect(() => {
    (async () => {
      const data = await AsyncStorage.getItem("user");
      setuserData(!isNil(data) ? JSON.parse(data) : null);
    })();
  }, []);
  const handleLogin = async () => {
    if (!isNil(userData)) {
      toast.show(
        `You have successfully sign up as an ${userData?.profileData?.role} user to Cooptalite. Welcome ! 👋`,
        {
          type: "success",
          placement: "top",
          duration: 4000,
          animationType: "zoom-in", //zoom-in
        }
      );

      await SecureStore.setItemAsync("user", JSON.stringify(userData));
      navigate("ScreenNavigator");
    } else {
      navigate("Login");
    }
  };
  return (
    <SafeAreaView>
      <View>
        <View
          style={{
            paddingHorizontal: Spacing * 5,
            paddingTop: Spacing * 10,
          }}
        >
          <ImageBackground
            style={{
              height: 100,
            }}
            resizeMode="contain"
            source={require("../assets/images/logo-primary.png")}
          />
        </View>

        <View
          style={{
            paddingHorizontal: Spacing * 5,
            paddingTop: Spacing * 10,
          }}
        >
          <Text
            style={{
              fontSize: FontSize.xxLarge,
              color: Colors.primary,
              fontFamily: Font["poppins-bold"],
              textAlign: "center",
            }}
          >
            Discover Your Dream Job here
          </Text>

          <Text
            style={{
              fontSize: FontSize.small,
              color: Colors.text,
              fontFamily: Font["poppins-regular"],
              textAlign: "center",
              marginTop: Spacing * 2,
            }}
          >
            Explore all the existing job roles based or your interest and study
            major
          </Text>
        </View>
        <View
          style={{
            paddingHorizontal: Spacing * 2,
            paddingTop: Spacing * 6,
            flexDirection: "row",
          }}
        >
          <TouchableOpacity
            onPress={() => handleLogin()}
            style={{
              backgroundColor: Colors.primary,
              paddingVertical: Spacing * 1.5,
              paddingHorizontal: Spacing * 2,
              width: "100%",
              borderRadius: Spacing,
              shadowColor: Colors.primary,
              shadowOffset: {
                width: 0,
                height: Spacing,
              },
              shadowOpacity: 0.3,
              shadowRadius: Spacing,
            }}
            disabled={userData === ""}
          >
            {userData === "" ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text
                style={{
                  fontFamily: Font["poppins-semiBold"],
                  color: Colors.onPrimary,
                  fontSize: FontSize.large,
                  textAlign: "center",
                }}
              >
                {!isNil(userData) ? (
                  <>
                    Login as{" "}
                    <Text
                      style={{
                        fontFamily: Font["poppins-bold"],
                        color: Colors.onPrimary,
                        fontSize: FontSize.large,
                        textAlign: "center",
                      }}
                    >
                      {userData.profileData.header.username}
                    </Text>
                  </>
                ) : (
                  <Text
                    style={{
                      fontFamily: Font["poppins-bold"],
                      color: Colors.onPrimary,
                      fontSize: FontSize.large,
                      textAlign: "center",
                    }}
                  >
                    Login
                  </Text>
                )}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({});
