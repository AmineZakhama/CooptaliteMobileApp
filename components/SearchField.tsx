import {
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TextInput,
  TextInputChangeEventData,
  View,
} from "react-native";
import React from "react";
import { BlurView } from "expo-blur";
import SPACING from "../constants/Spacing";

import { Ionicons } from "@expo/vector-icons";
import Colors from "../constants/Colors";
import Spacing from "../constants/Spacing";
import Font from "../constants/Font";

const SearchField = ({
  onChange,
  value,
  placeholder,
}: {
  onChange: (val: NativeSyntheticEvent<TextInputChangeEventData>) => void;
  value: string;
  placeholder: string;
}) => {
  return (
    <View
      style={{
        borderRadius: SPACING,
        overflow: "hidden",
      }}
    >
      <BlurView
        intensity={30}
        style={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <TextInput
          style={{
            width: "100%",
            borderColor: Colors.darkText,
            color: Colors.darkText,
            fontFamily: Font["poppins-regular"],
            fontSize: Spacing * 2,
            padding: Spacing * 1.2,
            paddingLeft: Spacing * 5,
            backgroundColor: Colors.lightPrimary,
          }}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          placeholderTextColor={Colors.gray_100}
        />
        <Ionicons
          style={{
            position: "absolute",
            left: Spacing,
            fontFamily: Font["poppins-regular"],
          }}
          name="search"
          color={Colors.gray}
          size={Spacing * 2.5}
        />
      </BlurView>
    </View>
  );
};

export default SearchField;

const styles = StyleSheet.create({});
