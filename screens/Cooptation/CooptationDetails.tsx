import {
  Button,
  Dimensions,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  AntDesign,
  Entypo,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import Spacing from "../../constants/Spacing";
import Colors from "../../constants/Colors";
import Font from "../../constants/Font";
import { ActivityIndicator, Divider, Text } from "react-native-paper";
import Icon, { Icons } from "../../components/Icons";
import _ from "lodash";

const CooptationDetails: React.FC<any> = ({ route, navigation }) => {
  const cooptation = route.params.cooptation;
  const Height = Dimensions.get("window").height - Spacing;
  const Width = Dimensions.get("window").width - Spacing * 3;

  return (
    <SafeAreaView>
      <ScrollView
        contentContainerStyle={{
          flexDirection: "column",
          justifyContent: "center",
          alignContent: "center",
          alignItems: "center",
          marginTop: Platform.OS !== 'ios' ? Spacing * 5 : 0
        }}
      >
        <View
          style={{
            padding: Spacing * 2,
            backgroundColor: Colors.lightCooptalite,
            borderRadius: Spacing * 1,
            borderColor: Colors.white,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 3,
            },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 7,
            marginTop: Spacing,
            marginBottom: Spacing * 1.5,
            maxHeight: Height,
            width: Width,
          }}
        >
          <Text
            variant="headlineSmall"
            style={{
              color: Colors.primary,
              fontFamily: Font["poppins-bold"],
              alignSelf: "center",
              marginBottom:Spacing
            }}
          >
            Details
          </Text>
         
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Offer By :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.offer?.create_by?.profileData?.header?.username}
            </Text>
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            status :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.status}
            </Text>
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            trustrate :{" "}
            {_.times(cooptation?.trustrate ?? 0, (i) => (
              <Icon key={i} name="star" type={Icons.Feather} />
            ))}
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Score :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.currentMemberScore}
            </Text>
          </Text>
        </View>

        <View
          style={{
            padding: Spacing * 2,
            backgroundColor: Colors.lightCooptalite,
            borderRadius: Spacing * 1,
            borderColor: Colors.white,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 3,
            },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 7,
            marginTop: Spacing,
            marginBottom: Spacing * 1.5,
            maxHeight: Height,
            width: Width,
          }}
        >
          <Text
            variant="headlineSmall"
            style={{
              color: Colors.primary,
              fontFamily: Font["poppins-bold"],
              alignSelf: "center",
              marginBottom:Spacing
            }}
          >
            Member
          </Text>
         
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Name :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.member?.profileData?.header?.username}
            </Text>
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Email :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.member?.profileData?.userAbout?.email}
            </Text>
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Current Score :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.currentMemberScore}
            </Text>
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Phone Number :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.member?.profileData?.header?.contact}
            </Text>
          </Text>
        </View>
        <View
          style={{
            padding: Spacing * 2,
            backgroundColor: Colors.lightCooptalite,
            borderRadius: Spacing * 1,
            borderColor: Colors.white,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 3,
            },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 7,
            marginTop: Spacing,
            marginBottom: Spacing * 1.5,
            maxHeight: Height,
            width: Width,
          }}
        >
          <Text
            variant="headlineSmall"
            style={{
              color: Colors.primary,
              fontFamily: Font["poppins-bold"],
              alignSelf: "center",
              marginBottom:Spacing
            }}
          >
            Candidat
          </Text>
        
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Name :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.candidat?.profileData?.header?.username}
            </Text>
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Email :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.candidat?.profileData?.userAbout?.email}
            </Text>
          </Text>

          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Phone Number :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.candidat?.profileData?.header?.contact}
            </Text>
          </Text>
        </View>
        <View
          style={{
            padding: Spacing * 2,
            backgroundColor: Colors.lightCooptalite,
            borderRadius: Spacing * 1,
            borderColor: Colors.white,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 3,
            },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 7,
            marginTop: Spacing,
            marginBottom: Spacing * 1.5,
            maxHeight: Height,
            width: Width,
          }}
        >
          <Text
            variant="headlineSmall"
            style={{
              color: Colors.primary,
              fontFamily: Font["poppins-bold"],
              alignSelf: "center",
              marginBottom:Spacing
            }}
          >
            Offer
          </Text>
         
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Offer Title :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.offer?.title}
            </Text>
          </Text>
          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Offer type:{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.type}
            </Text>
          </Text>

          <Text
            variant="titleMedium"
            style={{
              color: Colors.darkText,
              fontFamily: Font["poppins-regular"],
            }}
          >
            Descriiption :{" "}
            <Text
              variant="titleMedium"
              style={{
                color: Colors.darkText,
                fontFamily: Font["poppins-semiBold"],
              }}
            >
              {cooptation?.offer?.description}
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CooptationDetails;
