import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
} from "react-native";
import { Download } from "lucide-react-native";
import { useLocalSearchParams } from "expo-router";
import axios from "axios";

// 1️⃣ Define types
type Product = {
  _id: string;
  name: string;
  images: string[];
  price: number;
};

type OrderItem = {
  productId: Product;
  price: number;
  quantity: number;
  size: string;
};

type Order = {
  _id: string;
  items: OrderItem[];
  createdAt: string;
  total:number;
};

const OrderHistory = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const { userId } = useLocalSearchParams();
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (!userId || typeof userId !== "string") return;
        console.log("Calling order route with userId:", userId);
        const res = await axios.get(`https://myntra-clone-app-iz0h.onrender.com/order/user/${userId}`);
        setOrders(res.data);
      } catch (err) {
        console.error(err);
        Alert.alert("Error", "Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [userId]);

  const handleDownloadInvoice = async (orderId: string) => {
    try {
      const url = `https://myntra-clone-app-iz0h.onrender.com/order/${orderId}/invoice`;
      Linking.openURL(url);
    } catch (err) {
      console.error("Download failed:", err);
      Alert.alert("Error", "Could not download invoice.");
    }
  };

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#de3b61ff" />;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Order History</Text>
      {orders.map((order) => (
        <View key={order._id} style={styles.card}>
            <TouchableOpacity style={styles.downloadButton} onPress={() => handleDownloadInvoice(order._id)}>
            <Download size={20} color="#333" />
            </TouchableOpacity>

            <Text style={styles.subText}>
            Ordered on: {new Date(order.createdAt).toLocaleDateString()}
            </Text>

            {order.items.map((item, idx) => (
            <View key={order._id + idx} style={styles.row}>
                <Image
                  source={{
                    uri: item.productId.images?.[0] || "https://via.placeholder.com/150",
                  }}
                  style={styles.image}
                />
                <View style={styles.details}>
                <Text style={styles.name}>{item.productId.name}</Text>
                <View style={styles.priceRow}>
                    <Text style={styles.singlePrice}>₹{item.price} each</Text>
                    <View style={styles.qtyCircle}>
                    <Text style={styles.qtyText}>x{item.quantity}</Text>
                    </View>
                    <View style={styles.qtyCircle1}>
                    <Text style={styles.qtyText}>{item.size}</Text>
                    </View>
                </View>
                <Text style={styles.total}>Amount: ₹{item.price * item.quantity}</Text>
                </View>
                {idx === order.items.length - 1 && (
                  <Text style={styles.downloadButton1}>
                    Total: ₹{order.total}
                  </Text>
                )}
            </View>
            ))}
        </View>
        ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop:26,
    marginBottom: 16,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    elevation: 2,
    position: "relative",
  },
  downloadButton: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 6,
    zIndex: 10,
  },
  downloadButton1: {
    position: "absolute",
    top:80,
    right: 10,
    padding: 6,
    zIndex: 10,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  image: {
    width: 110,
    height: 110,
    borderRadius: 5,
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  subText: {
    fontSize: 13,
    color: "#555",
    marginBottom: 2,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  singlePrice: {
    fontSize: 14,
    color: "#444",
  },
  qtyCircle: {
    backgroundColor: "#e76b94ff",
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 10,
  },
  qtyCircle1: {
    backgroundColor: "#e76b94ff",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 10,
  },
  qtyText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  total: {
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 6,
    color: "#de3b61ff",
  },
});

export default OrderHistory;
