import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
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
import { set } from "lodash";
type Props = NativeStackScreenProps<RootStackParamList, "Login">;

const ForgotPass: React.FC<Props> = ({ navigation: { navigate } }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setpassword] = useState<string>("");
  const [loading, setloading] = useState<boolean>(false);

  const [sendEmail, setsendEmail] = useState<string>("1");
  const [codeuser, setcodeuser] = useState<string>("");
  const [user, setuser] = useState<any>();

  const toast = useToast();
  const random4DigitWithZeros = () =>
    Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");
  const handleLogin = async () => {
    // navigate("ScreenNavigator");
    await fetch(`https://www.cooptalite.fr:8443/api/user/email`, {
      method: "POST",
      body: JSON.stringify({
        email: email,
      }),
      headers: {
        "content-type": "application/json",
      },
    })
      .then((response) => response.json())
      .then(async (res) => {
       const resultat = res
        if (res.statusCode) {
          toast.show(res.message, {
            type: "normal",
            placement: "top",
            duration: 4000,
            animationType: "zoom-in", //zoom-in
          })
        } else {
          console.log("haja okhra",resultat)
          setuser(resultat)
          const code = random4DigitWithZeros();

          await SecureStore.setItemAsync("code", JSON.stringify(code));
          await AsyncStorage.setItem("code", JSON.stringify(code));
          const templateParams = {
            email: "ihebbaccouch1999@gmail.com",
            code: code,
          };
          const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
            method: "POST",
            headers: { "Content-Type": "application/json", Origin: "exp://127.0.0.1:19000" },
            body: JSON.stringify({
              service_id: "service_cibv4yg",
              template_id: "template_khddnzi",
              user_id: "kX-KurubRXhqJ7G2D",
              template_params: templateParams,
            }),
          });
          console.log("eeeeeeeeee");
          setsendEmail("2");
          console.log("res", res);
        }
      });
 
  };
  const CodeVerification = async () => {
    let codeStoreg = await SecureStore.getItemAsync("code");
    codeStoreg = JSON.parse(codeStoreg??"")
    if (codeStoreg===codeuser){
      console.log("dddd");
      setsendEmail("3");
    }else {
      toast.show("verifie le code envoyé par mail", {
        type: "normal",
        placement: "top",
        duration: 4000,
        animationType: "zoom-in", //zoom-in
      });
    }
  
  };
  const resetpass = async () => {
    // navigate("ScreenNavigator");
    await fetch(`https://www.cooptalite.fr:8443/api/user/admin/update/password`, {
      method: "PUT",
      body: JSON.stringify({
        id: user?.user?._id,
  Password: password,
      }),
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${user?.token}`,
      },
    })
      .then((response) => response.json())
      .then(async (res) => {
        console.log("user",user)
        // console.log("dddd");
        navigate ("Login");
      })

  };
  return sendEmail === "1" ? (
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
            Forget Password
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
          {/* <AppTextInput
            value={password}
            onChange={(val) => {
              setpassword(val.nativeEvent.text);
            }}
            secureTextEntry={true}
            textContentType="password"
            placeholder="Password"
          /> */}
        </View>
        {/* 
        <View>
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
        </View> */}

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
              Send Email
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  ) : sendEmail === "2" ? (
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
            Code Verification
          </Text>
          {/* <Text
            style={{
              fontFamily: Font["poppins-semiBold"],
              fontSize: FontSize.large,
              maxWidth: "60%",
              textAlign: "center",
              marginBottom: Spacing * 5,
            }}
          >
            Welcome Back You've Been Missed!
          </Text> */}
        </View>
        <View
          style={{
            marginVertical: Spacing * 3,
          }}
        >
          <AppTextInput
            value={codeuser}
            onChange={(val) => {
              setcodeuser(val.nativeEvent.text);
            }}
            placeholder="Code"
          />
          {/* <AppTextInput
            value={password}
            onChange={(val) => {
              setpassword(val.nativeEvent.text);
            }}
            secureTextEntry={true}
            textContentType="password"
            placeholder="Password"
          /> */}
        </View>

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
          onPress={() => CodeVerification()}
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
              Verification
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  ) : (
    sendEmail === "3" && (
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
              Create New Password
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
              value={password}
              onChange={(val) => {
                setpassword(val.nativeEvent.text);
              }}
              secureTextEntry={true}
              textContentType="password"
              placeholder="Confirm New Password"
            />
          </View>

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
            onPress={() => resetpass()}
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
                Update
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  );
};

export default ForgotPass;

const styles = StyleSheet.create({});
