import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import Spacing from "../constants/Spacing";
import FontSize from "../constants/FontSize";
import Colors from "../constants/Colors";
import Font from "../constants/Font";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import AppTextInput from "../components/AppTextInput";
import * as SecureStore from "expo-secure-store";
import { useToast } from "react-native-toast-notifications";
import { ActivityIndicator } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

const LoginScreen: React.FC<Props> = ({ navigation: { navigate } }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setpassword] = useState<string>("");
  const [loading, setloading] = useState<boolean>(false);

  const toast = useToast();

  const handleLogin = async () => {
    setloading(true);
    await fetch(`https://www.cooptalite.fr:8443/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({
        email: email,
        password: password,
      }),
      headers: { "content-type": "application/json" },
    })
      .then((response) => response.json())
      .then(async (res) => {
        if (res.statusCode) {
          toast.show("unauthorized 🔐, please check your password or email", {
            type: "danger",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
          setloading(false);
          navigate("Login");
        } else {
          toast.show(
            `You have successfully sign up as an ${res?.user_data?._doc?.profileData?.role} user to Cooptalite. Welcome ! 👋`,
            {
              type: "success",
              placement: "top",
              duration: 4000,
              animationType: "zoom-in", //zoom-in
            }
          );

          await SecureStore.setItemAsync(
            "user",
            JSON.stringify({
              ...res?.user_data?._doc,
              score: res.score,
              token: res.access_token,
            })
          );
          await AsyncStorage.setItem(
            "user",
            JSON.stringify({
              ...res?.user_data?._doc,
              score: res.score,
              token: res.access_token,
            })
          );

          setloading(false);
          navigate("ScreenNavigator");
        }
      })
      .catch((val) => {
        alert(val);
      });
  };
  return (
    <SafeAreaView>
      <View
        style={{
          padding: Spacing * 2,
        }}
      >
        <View
          style={{
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: FontSize.xLarge,
              color: Colors.primary,
              fontFamily: Font["poppins-bold"],
              marginVertical: Spacing * 3,
              marginBottom: Spacing * 4,
            }}
          >
            Login Here
          </Text>
          <Text
            style={{
              fontFamily: Font["poppins-semiBold"],
              fontSize: FontSize.large,
              maxWidth: "60%",
              textAlign: "center",
              marginBottom: Spacing * 5,
            }}
          >
            Welcome Back You've Been Missed!
          </Text>
        </View>
        <View
          style={{
            marginVertical: Spacing * 3,
          }}
        >
          <AppTextInput
            value={email}
            onChange={(val) => {
              setEmail(val.nativeEvent.text);
            }}
            placeholder="Email"
          />
          <AppTextInput
            value={password}
            onChange={(val) => {
              setpassword(val.nativeEvent.text);
            }}
            secureTextEntry={true}
            textContentType="password"
            placeholder="Password"
          />
        </View>

        <TouchableOpacity onPress={() => navigate("ForgotPass")}>
          <Text
            style={{
              fontFamily: Font["poppins-semiBold"],
              fontSize: FontSize.small,
              color: Colors.primary,
              alignSelf: "flex-end",
            }}
          >
            Forgot your password ?
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            padding: Spacing * 2,
            backgroundColor: Colors.primary,
            marginVertical: Spacing * 3,
            borderRadius: Spacing,
            shadowColor: Colors.primary,
            shadowOffset: {
              width: 0,
              height: Spacing,
            },
            shadowOpacity: 0.3,
            shadowRadius: Spacing,
          }}
          onPress={() => handleLogin()}
        >
          {loading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text
              style={{
                fontFamily: Font["poppins-bold"],
                color: Colors.onPrimary,
                textAlign: "center",
                fontSize: FontSize.large,
              }}
            >
              Sign in
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({});
