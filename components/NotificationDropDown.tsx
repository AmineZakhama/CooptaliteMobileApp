import React, { useEffect, useState } from "react";
import { Dimensions, ScrollView, View } from "react-native";
import { io, Socket } from "socket.io-client";
import Spacing from "../constants/Spacing";
import Colors from "../constants/Colors";
import { Badge, IconButton, List, Portal, Modal, Text, Button, Divider, ActivityIndicator } from "react-native-paper";
import * as SecureStore from "expo-secure-store";
import _, { isEmpty } from "lodash";
import { useToast } from "react-native-toast-notifications";
import Icon, { Icons } from "./Icons";
import Font from "../constants/Font";

const socket = io("https://www.cooptalite.fr:8443");
const NBmaxNotif = 30;
const screenWidth = Dimensions.get("window").width;

const NotificationDropDown = () => {
  const [visible, setVisible] = useState(false);
  const showModal = () => setVisible(true);
  const hideModal = () => setVisible(false);
  const toast = useToast();

  const [userData, setuserData] = useState<any>();
  const [isConnected, setIsConnected] = useState<any>(socket.connected);
  const [serverData, setServerData] = useState<any>([]);
  const [state, setstate] = useState<any>({ old: [] });
  const [ServerChat, setServerChat] = useState<any>([]);
  const [NotificationConfig, setNotificationConfig] = useState<any>([]);
  const [Notification, setNotification] = useState<any>([]);
  useEffect(() => {
    (async () => {
      const userData = await SecureStore.getItemAsync("user");
      if (userData) {
        setuserData(JSON.parse(userData));
      }
    })();
    socket.on("connect", () => {
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("notif", (e) => {
      if (!_.isEqual(_.uniqBy([e, ...serverData], "userId"), serverData)) {
        setServerData((serverData: any) => _.uniqBy([e, ...serverData], "userId"));
      }
    });

    socket.on("chat", (e) => {
      setServerChat((serverData: any) => [e, ...serverData]);
    });

    return () => {
     
      socket.off("connect");
      socket.off("disconnect");
      socket.off("notif");
    };
  }, []);

  const getNotif = async () => {
    await fetch(`https://www.cooptalite.fr:8443/api/notifcation/${userData._id}`, {
      method: "GET",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${userData?.token}`,
      },
    })
      .then((response) => response.json())
      .then(async (res) => {
        setNotification(_.reverse(res?.list));
      });
  };

  useEffect(() => {
    if (!isEmpty(userData)) {
      (async () => {
        await fetch(`https://www.cooptalite.fr:8443/api/notifConfig/user/${userData._id}`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${userData?.token}`,
          },
        })
          .then((response) => response.json())
          .then(async (res) => {
            setNotificationConfig(res);
          });

        await getNotif();
      })();
    }
  }, [userData]);

  useEffect(() => {
    if (userData?._id && !isEmpty(serverData)) {
      if (
        serverData.map((el) => el.userId).includes(userData._id) &&
        NotificationConfig?.listNotificationModule?.includes(serverData.find((el) => el?.userId === userData._id)?.type)
      ) {
        getNotif().then(() => {
          toast.show("New notification! 🔔", {
            type: "normal",
            placement: "top",
            duration: 4000,
            animationType: "zoom-in", //zoom-in
          });
        });
      }
    }
  }, [serverData.length]);

  useEffect(() => {
    if (userData?._id && !isEmpty(ServerChat)) {
      if (ServerChat[0]?.userId === userData._id) {
        toast.show(`New message: ${ServerChat[0]?.chat.message} `, {
          type: "normal",
          placement: "top",
          duration: 5000,
          animationType: "zoom-in", //zoom-in
        });
      }
    }
  }, [ServerChat.length]);
  const handelread = async (item: any) => {
    if (!item?.isOpened) {
      await fetch(`https://www.cooptalite.fr:8443/api/notifcation/${userData._id}/${item.id}`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${userData?.token}`,
        },
      })
        .then((response) => response.json())
        .then(async (res) => {
          await getNotif();
        });
    }
  };
  return (
    <View>
      <IconButton icon="bell" iconColor={Colors.primary} size={30} style={{ alignSelf: "flex-end" }} onPress={showModal} />
      <Badge
        style={{
          position: "absolute",
          top: 5,
          right: 5,
          color: Colors.white,
          fontWeight: "bold",
          backgroundColor: Colors.danger,
        }}
      >
        {Notification?.filter((el: any) => el.isOpened === false)?.length ?? 0}
      </Badge>
      <Portal>
        <Modal
          visible={visible}
          onDismiss={hideModal}
          contentContainerStyle={{
            backgroundColor: "white",
            borderRadius: Spacing,
            padding: Spacing / 2,
            margin: Spacing * 4,
            maxHeight: screenWidth,
          }}
        >
          <ScrollView>
            {Notification?.slice(0, NBmaxNotif).map((item: any, index: number) => (
              <>
                <List.Item
                  key={_.uniqueId()}
                  onPress={() => handelread(item)}
                  style={{
                    backgroundColor: item.isOpened ? "transparent" : Colors.lightCooptalite,
                    borderRadius: Spacing,
                    padding: Spacing,
                    margin: Spacing / 2,
                  }}
                  title={
                    <Text
                      key={_.uniqueId()}
                      variant="bodyMedium"
                      style={{
                        fontFamily: Font["poppins-regular"],
                        color: Colors.gray,
                      }}
                    >
                      {item.title}
                    </Text>
                  }
                  description={
                    <>
                      <Text
                        key={_.uniqueId()}
                        variant="bodySmall"
                        style={{
                          fontFamily: Font["poppins-semiBold"],
                          color: Colors.primary,
                        }}
                      >
                        {item.date}
                        {"\n"}
                      </Text>
                      <Text
                        key={_.uniqueId()}
                        variant="bodySmall"
                        style={{
                          fontFamily: Font["poppins-regular"],
                          color: Colors.gray_100,
                        }}
                      >
                        {item.subtitle}
                      </Text>
                    </>
                  }
                  left={(props) => (
                    <Icon key={_.uniqueId()} type={Icons.Feather} name={_.toLower(item.avatarIcon)} color={Colors.primary} />
                  )}
                />
                <Divider key={_.uniqueId()} />
              </>
            ))}
          </ScrollView>
        </Modal>
      </Portal>
    </View>
  );
};

export default NotificationDropDown;
