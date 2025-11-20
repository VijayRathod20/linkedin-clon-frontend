import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import ChatSidebar from "../components/ChatSidebar";
import ChatWindow from "../components/ChatWindow";
import { useLocation } from "react-router-dom";

const ChatPage = () => {
  const [activeFriendId, setActiveFriendId] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const userId = params.get("user");
    if (userId) setActiveFriendId(userId);
  }, [location.search]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col sm:flex-row mt-4 px-2 sm:px-4 gap-2">
        <ChatSidebar
          activeFriendId={activeFriendId}
          onSelectFriend={setActiveFriendId}
        />
        <ChatWindow friendId={activeFriendId} />
      </main>
    </div>
  );
};

export default ChatPage;
