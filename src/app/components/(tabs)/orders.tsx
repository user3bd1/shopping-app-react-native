import { ProductItem, UserInfo } from "@/types/types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTheme } from "../../../context/ThemeContext";

export default function OrdersScreen() {
  const [orders, setOrders] = useState<ProductItem[]>([]);
  const { isDark } = useTheme();

  useFocusEffect(
    useCallback(() => {
      const getOrders = async () => {
        let userId = 0;
        const getUserId: string | null = await AsyncStorage.getItem("userId");
        if (getUserId != null) userId = parseInt(getUserId);

        const usersApi = process.env.EXPO_PUBLIC_USERS;
        if (!usersApi) return undefined;
        const res = await fetch(usersApi);
        const data = await res.json();
        const allUsers: UserInfo[] = data;
        const user: UserInfo[] = allUsers.filter((p) => p.id == userId);
        if (user.length == 0) {
          Alert.alert("Couldn't fetch user data");
          router.replace("/");
        } else {
          setOrders(user[0].orders || []);
        }
      };

      getOrders();
    }, []),
  );

  const deleteFromOrders = async (id: number) => {
    let userId = 0;
    const getUserId: string | null = await AsyncStorage.getItem("userId");
    if (getUserId != null) userId = parseInt(getUserId);
    const usersApi = process.env.EXPO_PUBLIC_USERS;
    if (!usersApi) return undefined;
    const resUser = await fetch(usersApi);
    const dataUser = await resUser.json();
    const allUsers: UserInfo[] = dataUser;
    const user: UserInfo[] = allUsers.filter((p) => p.id == userId);
    if (user.length == 0) return Alert.alert("Couldn't fetch user data");

    const newOrders: ProductItem[] = user[0].orders.filter((p) => p.id !== id);
    const updatedUserObject = {
      ...user[0],
      orders: newOrders,
    };

    const updateUserOrders = await fetch(
      `${process.env.EXPO_PUBLIC_USERS}/${user[0].id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedUserObject),
      },
    );

    if (!updateUserOrders.ok) {
      Alert.alert("Failed to update database");
    } else {
      setOrders(newOrders);
      Alert.alert(
        "Product has been deleted from your orders list successfully",
      );
    }
  };

  const totalPrice = orders.reduce((sum, item) => sum + (item.price || 0), 0);

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>
          My Orders
        </Text>
        <Text style={[styles.itemCount, isDark && styles.itemCountDark]}>
          {orders.length} orders
        </Text>
      </View>

      <FlatList
        data={orders}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContainer,
          orders.length > 0 ? { paddingBottom: 160 } : { paddingBottom: 90 },
        ]}
        renderItem={({ item: p }) => (
          <View style={[styles.card, isDark && styles.cardDark]} key={p.id}>
            <View style={styles.orderTopRow}>
              <Text
                style={[styles.orderIdText, isDark && styles.orderIdTextDark]}
              >
                Order #{p.id}
              </Text>
              <MaterialCommunityIcons
                name="trash-can-outline"
                color="#FF3B30"
                size={22}
                onPress={() => deleteFromOrders(p.id!)}
              />
            </View>

            <View style={[styles.divider, isDark && styles.dividerDark]} />

            <View style={styles.productRow}>
              <Image
                source={{
                  uri:
                    p.images && p.images[0]
                      ? p.images[0]
                      : "https://via.placeholder.com/100",
                }}
                style={[styles.image, isDark && styles.imageDark]}
                resizeMode="contain"
              />

              <View style={styles.detailsContainer}>
                <Text style={styles.brandText}>{p.brand}</Text>
                <Text
                  style={[styles.titleText, isDark && styles.titleTextDark]}
                  numberOfLines={1}
                >
                  {p.title}
                </Text>
                <Text
                  style={[
                    styles.descriptionText,
                    isDark && styles.descriptionTextDark,
                  ]}
                  numberOfLines={2}
                >
                  {p.description}
                </Text>
                <Text
                  style={[styles.priceText, isDark && styles.priceTextDark]}
                >
                  {p.price} €
                </Text>
              </View>
            </View>
          </View>
        )}
      />

      {orders.length > 0 && (
        <View
          style={[
            styles.checkoutContainer,
            isDark && styles.checkoutContainerDark,
          ]}
        >
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>
              Total Payment
            </Text>
            <Text style={[styles.totalPrice, isDark && styles.totalPriceDark]}>
              {totalPrice.toFixed(2)} €
            </Text>
          </View>

          <Pressable
            style={[styles.payButton, isDark && styles.payButtonDark]}
            onPress={() =>
              router.push({
                pathname: "/components/checkout",
                params: { total: totalPrice.toFixed(2) },
              })
            }
          >
            <Text style={styles.payButtonText}>Proceed to Payment</Text>
            <MaterialCommunityIcons
              name="arrow-right"
              color="#FFFFFF"
              size={20}
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  containerDark: {
    backgroundColor: "#121212",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  headerTitleDark: {
    color: "#F4F4F4",
  },
  itemCount: {
    fontSize: 14,
    color: "#8E8E93",
    fontWeight: "600",
  },
  itemCountDark: {
    color: "#A0A0A5",
  },
  listContainer: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#F8F8FA",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EFEFF1",
  },
  cardDark: {
    backgroundColor: "#1E1E22",
    borderColor: "#2C2C30",
  },
  orderTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  orderIdText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#5B1D88",
  },
  orderIdTextDark: {
    color: "#D0BCFF",
  },
  divider: {
    height: 1,
    backgroundColor: "#EFEFF1",
    marginBottom: 12,
  },
  dividerDark: {
    backgroundColor: "#2C2C30",
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  image: {
    width: 75,
    height: 75,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    marginRight: 12,
  },
  imageDark: {
    backgroundColor: "#2C2C30",
  },
  detailsContainer: {
    flex: 1,
    justifyContent: "center",
  },
  brandText: {
    fontSize: 10,
    color: "#8E8E93",
    marginBottom: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  titleText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1C1C1E",
    marginBottom: 2,
  },
  titleTextDark: {
    color: "#E0E0E0",
  },
  descriptionText: {
    fontSize: 11,
    color: "#636366",
    marginBottom: 6,
  },
  descriptionTextDark: {
    color: "#A0A0A5",
  },
  priceText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#5B1D88",
  },
  priceTextDark: {
    color: "#D0BCFF",
  },
  checkoutContainer: {
    position: "absolute",
    bottom: 120,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#EFEFF1",
    zIndex: 5,
  },
  checkoutContainerDark: {
    backgroundColor: "#121212",
    borderTopColor: "#2C2C30",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 14,
    color: "#8E8E93",
    fontWeight: "600",
  },
  totalLabelDark: {
    color: "#A0A0A5",
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  totalPriceDark: {
    color: "#F4F4F4",
  },
  payButton: {
    backgroundColor: "#5B1D88",
    borderRadius: 12,
    height: 48,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  payButtonDark: {
    backgroundColor: "#7D3CB5",
  },
  payButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 8,
  },
});
