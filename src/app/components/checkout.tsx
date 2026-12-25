import { useTheme } from "@/context/ThemeContext";
import { ProductItem, OrderdOrders, UserInfo } from "@/types/types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function CheckoutScreen() {
  const { total } = useLocalSearchParams<{ total?: string }>();
  const { isDark } = useTheme();
  const [user, setUser] = useState<UserInfo>();
  const [cardholder, setCardholder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchUserOrders = async () => {
      try {
        let userId = 0;
        const storedUserId = await AsyncStorage.getItem("userId");
        if (storedUserId != null) userId = parseInt(storedUserId, 10);

        const usersApi = process.env.EXPO_PUBLIC_USERS;
        if (!usersApi) return;

        const res = await fetch(usersApi);
        const allUsers: UserInfo[] = await res.json();
        const currentUser = allUsers.find((u) => u.id == userId);

        if (currentUser) {
          setUser(currentUser);
          setCardholder(currentUser.firstName + currentUser.lastName);
          setCardNumber(currentUser.cardNum);
          setCvc(currentUser.cvv);
          setExpiry(
            `${currentUser.cardExpiryMonth}/${currentUser.cardExpiryYear}`,
          );
        }
      } catch {
        Alert.alert("Error", "Could not load your orders.");
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchUserOrders();
  }, []);

  const computedTotal =
    total ??
    user?.orders.reduce((sum, item) => sum + (item.price || 0), 0).toFixed(2);

  const handleFakeStripePayment = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    if (!user) return undefined;

    try {

      if (user.cardNum.length === 0) Alert.alert("You have to add a card to order")
      else {

        const usersApi = process.env.EXPO_PUBLIC_USERS;

        const currentOrderdOrders: OrderdOrders[] = Array.isArray(
          user?.orderdOrders,
        )
          ? user.orderdOrders
          : [];



        const orderedOrders: ProductItem[] = (user.orders ?? []).map((order) => ({
          id: order.id,
          brand: order.brand,
          category: order.category,
          description: order.description,
          title: order.title,
          dimensions: order.dimensions,
          price: order.price,
          weight: order.weight,
          images: order.images,
        }));

        const orderedOrdersList: OrderdOrders = {
          id: user.orderdOrders.length + 1,
          orderDate: new Date,
          orderedOrders: orderedOrders
        }


        const updatedUser = {
          ...user,
          orders: [],
          orderdOrders: [...currentOrderdOrders, orderedOrdersList],
        };

        const url = `${usersApi}/${user.id}`;

        const res = await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedUser),
        });

        if (!res.ok) {
          const errorText = await res.json();
          throw new Error(`API ${res.status}: ${errorText || res.statusText}`);
        }

        setProcessing(false);
        Alert.alert(
          "Payment Successful",
          `Charged ${computedTotal} € on card ending in ${user?.cardNum.slice(-4)}.`,
          [
            {
              text: "Done",
              onPress: () => router.replace("/components/(tabs)/home"),
            },
          ],
        );
      }

    } catch (err: any) {
      console.error("Finalize order error:", err);
      Alert.alert(
        "Could not finalize order",
        err?.message || "Unknown error occurred",
      );
    }
  };

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={isDark ? "#F4F4F4" : "#1C1C1E"}
          />
        </Pressable>
        <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>
          Checkout
        </Text>
      </View>

      <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
        Ordered Items ({user?.orders.length})
      </Text>

      {loadingOrders ? (
        <ActivityIndicator
          color={isDark ? "#D0BCFF" : "#5B1D88"}
          style={{ marginVertical: 20 }}
        />
      ) : (
        <FlatList
          data={user?.orders}
          scrollEnabled={false}
          keyExtractor={(item, idx) => `${item.id}-${idx}`}
          renderItem={({ item }) => (
            <View style={[styles.orderItem, isDark && styles.cardDark]}>
              <Image
                source={{
                  uri:
                    item.images && item.images[0]
                      ? item.images[0]
                      : "https://via.placeholder.com/80",
                }}
                style={styles.thumb}
                resizeMode="contain"
              />
              <View style={styles.orderInfo}>
                <Text
                  style={[styles.itemTitle, isDark && styles.titleDark]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text style={styles.itemSub}>Order #{item.id}</Text>
              </View>
              <Text style={[styles.itemPrice, isDark && styles.accentTextDark]}>
                {item.price} €
              </Text>
            </View>
          )}
        />
      )}

      <View style={[styles.cardForm, isDark && styles.cardDark]}>
        <View style={styles.stripeHeader}>
          <View style={styles.stripeBrandRow}>
            <MaterialCommunityIcons
              name="credit-card-chip-outline"
              size={22}
              color={isDark ? "#D0BCFF" : "#635BFF"}
            />
            <Text style={[styles.stripeTitle, isDark && styles.titleDark]}>
              Card Payment
            </Text>
          </View>
        </View>

        <Text style={[styles.label, isDark && styles.labelDark]}>
          Cardholder Name
        </Text>
        <TextInput
          placeholder="Jane Doe"
          placeholderTextColor={isDark ? "#7A7A85" : "#9E9EA6"}
          value={cardholder}
          onChangeText={setCardholder}
          style={[styles.input, isDark && styles.inputDark]}
        />

        <Text style={[styles.label, isDark && styles.labelDark]}>
          Card Number
        </Text>
        <TextInput
          placeholder="4242 4242 4242 4242"
          placeholderTextColor={isDark ? "#7A7A85" : "#9E9EA6"}
          keyboardType="number-pad"
          maxLength={19}
          value={cardNumber}
          onChangeText={setCardNumber}
          style={[styles.input, isDark && styles.inputDark]}
        />

        <View style={styles.row}>
          <View style={styles.halfCol}>
            <Text style={[styles.label, isDark && styles.labelDark]}>
              Expiry (MM/YY)
            </Text>
            <TextInput
              placeholder="12/28"
              placeholderTextColor={isDark ? "#7A7A85" : "#9E9EA6"}
              keyboardType="number-pad"
              maxLength={5}
              value={expiry}
              onChangeText={setExpiry}
              style={[styles.input, isDark && styles.inputDark]}
            />
          </View>

          <View style={styles.halfCol}>
            <Text style={[styles.label, isDark && styles.labelDark]}>CVC</Text>
            <TextInput
              placeholder="424"
              placeholderTextColor={isDark ? "#7A7A85" : "#9E9EA6"}
              keyboardType="number-pad"
              maxLength={4}
              value={cvc}
              onChangeText={setCvc}
              style={[styles.input, isDark && styles.inputDark]}
            />
          </View>
        </View>

        <View style={styles.totalSummary}>
          <Text style={[styles.totalLabel, isDark && styles.labelDark]}>
            Total to Pay
          </Text>
          <Text style={[styles.totalAmount, isDark && styles.titleDark]}>
            {computedTotal} €
          </Text>
        </View>

        <Pressable
          style={[
            styles.payBtn,
            isDark && styles.payBtnDark,
            processing && { opacity: 0.7 },
          ]}
          onPress={handleFakeStripePayment}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="lock" size={18} color="#FFFFFF" />
              <Text style={styles.payBtnText}>
                Pay {computedTotal} € with Stripe
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  containerDark: {
    backgroundColor: "#121212",
  },
  content: {
    padding: 20,
    paddingTop: 54,
    paddingBottom: 40,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
    right: 100,
  },
  headerTitleDark: {
    color: "#F4F4F4",
  },
  testBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  testBadgeText: {
    color: "#92400E",
    fontSize: 10,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1C1C1E",
    marginBottom: 12,
  },
  sectionTitleDark: {
    color: "#E5E5EA",
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F8FA",
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#EFEFF1",
  },
  cardDark: {
    backgroundColor: "#1E1E22",
    borderColor: "#2C2C30",
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    marginRight: 10,
  },
  orderInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1C1C1E",
  },
  titleDark: {
    color: "#F4F4F4",
  },
  itemSub: {
    fontSize: 11,
    color: "#8E8E93",
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: "#5B1D88",
    marginLeft: 8,
  },
  accentTextDark: {
    color: "#D0BCFF",
  },
  cardForm: {
    marginTop: 14,
    backgroundColor: "#F8F8FA",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EFEFF1",
  },
  stripeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  stripeBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stripeTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1C1C1E",
  },
  fillLink: {
    fontSize: 12,
    fontWeight: "700",
    color: "#5B1D88",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#636366",
    marginBottom: 6,
  },
  labelDark: {
    color: "#A0A0A5",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDE3",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1C1C1E",
    marginBottom: 14,
  },
  inputDark: {
    backgroundColor: "#121212",
    borderColor: "#38383E",
    color: "#F4F4F4",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfCol: {
    flex: 1,
  },
  totalSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#636366",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  payBtn: {
    backgroundColor: "#635BFF",
    height: 48,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  payBtnDark: {
    backgroundColor: "#7D3CB5",
  },
  payBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
