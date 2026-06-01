import RiderChatSDK from
  '@dhatvibs/rider-chat-sdk';

  const SupportScreen = ({ route, navigation }) => 
  {
    const { token, userId } = route.params;        

    return (
      <RiderChatSDK

  baseUrl="https://apigatway-4j3s.onrender.com"    
        riderToken={token}
        userId={userId}
        onClose={() => navigation.goBack()}        
      />
    );
  };
  export default SupportScreen;