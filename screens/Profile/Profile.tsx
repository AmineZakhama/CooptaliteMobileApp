import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { RootStackParamList } from "../../types";
import Icon, { Icons } from "../../components/Icons";

// Constants
import Spacing from "../../constants/Spacing";
import Colors from "../../constants/Colors";
import Font from "../../constants/Font";
import { isEmpty } from "lodash";

type Props = NativeStackScreenProps<RootStackParamList, "Profile">;

const Profile: React.FC<Props> = ({ navigation }) => {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [offers, setOffers] = useState([]);

  // Profile stats data
  const statsData = [
    { value: "122", label: "Cooptation" },
    { value: "67", label: "Applications" },
    { value: "150", label: "Linked Users" },
  ];

  // Load user data when screen is focused
  useFocusEffect(
    useCallback(() => {
      const fetchUserData = async () => {
        setIsLoading(true);
        try {
          const userData = await SecureStore.getItemAsync("user");
          if (userData) {
            setUser(JSON.parse(userData));
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setIsLoading(false);
        }
      };

      const fetchOfferData = async () => {
        try {
          const userData = await SecureStore.getItemAsync("user");

          await fetch(`https://www.cooptalite.fr:8443/api/offers/all`, {
            method: "GET",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${JSON.parse(userData)?.token}`,
            },
          })
            .then((response) => response.json())
            .then((res) => {
              console.log("eeeeeeeeeeeeeee", res);
              setOffers(res?.filter((el: any) => el.status === "SHARED"));
            });
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
        }
      };

      fetchUserData();
      fetchOfferData();
    }, [])
  );

  const handleLogout = async () => {
    try {
      await SecureStore.deleteItemAsync("user");
      await AsyncStorage.removeItem("user");
      navigation.navigate("Login");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.gray} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover Image */}
        <View style={styles.coverImageContainer}>
          <Image
            source={{
              uri: `https://www.cooptalite.fr:8443/upload/${user?.profileData?.header?.coverImg}`,
            }}
            resizeMode="cover"
            style={styles.coverImage}
          />
        </View>

        <View style={styles.profileContentContainer}>
          {/* Profile Image */}
          <Image
            source={{
              uri: `https://www.cooptalite.fr:8443/upload/${user?.profileData?.header?.avatar}`,
            }}
            resizeMode="cover"
            style={styles.profileImage}
          />

          {/* User Info */}
          <Text style={styles.username}>
            {user?.profileData?.header?.username || "User"}
          </Text>
          <Text style={styles.designation}>
            {user?.profileData?.header?.designation || "No designation"}
          </Text>

          {/* Location */}
          <View style={styles.locationContainer}>
            <MaterialIcons
              name="location-on"
              size={20}
              color={Colors.primary}
            />
            <Text style={styles.locationText}>
              {user?.profileData?.userAbout?.lives || "Location not set"}
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            {statsData.map((stat, index) => (
              <View key={index} style={styles.statItem}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => navigation.navigate("EditProfile")}
            >
              <Icon
                name="edit-2"
                type={Icons.Feather}
                size={16}
                style={styles.buttonIcon}
              />
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.logoutButton]}
              onPress={handleLogout}
            >
              <Text style={styles.logoutButtonText}>Log out</Text>
              <Icon
                name="log-out"
                type={Icons.Feather}
                size={16}
                style={styles.buttonIcon}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={{
            marginTop: Spacing * 3,
          }}
        >
          {/* <Text> My Offer List</Text> */}

          {offers?.map((offer: any) => (
            <TouchableOpacity
              // onPress={() => handleCardPress(offer)}
              key={offer._id}
              style={{
                paddingLeft: Spacing * 2,
                paddingRight: Spacing * 2,
              }}
            >
              <View
                style={{
                  backgroundColor: Colors.white,
                  borderRadius: Spacing,
                  borderColor: Colors.gray_200,
                  borderWidth: 2,
                  shadowColor: "rgba(1, 0, 0, 0.1)",
                  shadowOffset: {
                    width: 0,
                    height: 1,
                  },
                  shadowOpacity: 0.25,
                  shadowRadius: Spacing,
                  elevation: 5,

                  marginTop: Spacing,
                  marginBottom: Spacing * 1.5,
                  padding: Spacing,
                  // maxHeight: Height,
                  minWidth: "100%",
                }}
              >
                <View
                  style={{
                    maxWidth: "100%",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      paddingLeft: Spacing / 2,
                      paddingTop: Spacing / 2,
                    }}
                  >
                    <Image
                      style={{
                        resizeMode: "cover",
                        height: Spacing * 5,
                        width: Spacing * 5,
                        borderRadius: Spacing,
                        marginRight: Spacing * 2,
                        marginBottom: Spacing * 1.5,
                      }}
                      source={[
                        {
                          uri: `https://www.cooptalite.fr:8443/upload/${offer?.company?.logo}`,
                        },
                      ]}
                    />

                    <View
                      style={{
                        flexDirection: "column",
                        alignSelf: "flex-start",
                      }}
                    >
                      <View
                        style={{
                          width: offer?.title?.length >= 35 ? "80%" : "100%",
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: Font["poppins-semiBold"],
                            fontSize: Spacing * 1.5,
                            color: Colors.darkText,
                            textAlign: "left",
                          }}
                        >
                          {offer.title}
                        </Text>
                      </View>

                      <Text
                        style={{
                          fontFamily: Font["poppins-semiBold"],
                          fontSize: Spacing * 1.4,
                          color: Colors.gray_100,
                          textAlign: "left",
                        }}
                      >
                        {offer?.contract}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: Spacing / 5,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: Font["poppins-semiBold"],
                        fontSize: Spacing * 1,
                        color: Colors.secondary,
                        padding: Spacing / 1.5,
                      }}
                    >
                      Posted at {offer.date}
                    </Text>

                    <View
                      style={{
                        width: Spacing / 2,
                        height: Spacing / 2,
                        flexDirection: "row",
                        alignItems: "center",
                        // backgroundColor: Colors.secondary,
                        borderRadius: Spacing,
                        marginHorizontal: Spacing,
                      }}
                    />
                    <Text
                      style={{
                        fontFamily: Font["poppins-semiBold"],
                        fontSize: Spacing * 1.3,
                        color: Colors.primary,
                      }}
                    >
                      {offer.status}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.white,
  },
  coverImageContainer: {
    width: "100%",
  },
  coverImage: {
    height: Spacing * 15,
    width: "100%",
  },
  profileContentContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: Spacing * 2,
  },
  profileImage: {
    height: Spacing * 12,
    width: Spacing * 12,
    borderRadius: Spacing * 6,
    borderColor: Colors.primary,
    borderWidth: 3,
    marginTop: -Spacing * 6,
    backgroundColor: Colors.white,
  },
  username: {
    fontFamily: Font["poppins-bold"],
    fontSize: 20,
    color: Colors.primary,
    marginTop: Spacing,
  },
  designation: {
    color: Colors.black,
    fontFamily: Font["poppins-bold"],
    fontSize: 16,
    marginTop: Spacing / 2,
  },
  locationContainer: {
    flexDirection: "row",
    marginVertical: Spacing,
    alignItems: "center",
  },
  locationText: {
    fontFamily: Font["poppins-bold"],
    marginLeft: 4,
    color: Colors.text,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    paddingVertical: Spacing * 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors?.lightGray,
    borderTopWidth: 1,
    borderTopColor: Colors?.lightGray,
    marginVertical: Spacing,
  },
  statItem: {
    flexDirection: "column",
    alignItems: "center",
    paddingHorizontal: Spacing,
  },
  statValue: {
    fontFamily: Font["poppins-bold"],
    fontSize: 18,
    color: Colors.primary,
  },
  statLabel: {
    fontFamily: Font["poppins-bold"],
    fontSize: 14,
    color: Colors.text,
    marginTop: 2,
  },
  actionButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: Spacing * 2,
  },
  actionButton: {
    paddingVertical: Spacing,
    paddingHorizontal: Spacing * 2,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: Spacing,
  },
  editButton: {
    backgroundColor: Colors.primary,
  },
  logoutButton: {
    backgroundColor: Colors.lightDanger,
  },
  editButtonText: {
    fontFamily: Font["poppins-bold"],
    color: Colors.white,
    marginLeft: 4,
  },
  logoutButtonText: {
    fontFamily: Font["poppins-bold"],
    color: Colors.danger,
    marginRight: 4,
  },
  buttonIcon: {
    color: Colors.white,
  },
});

export default Profile;
