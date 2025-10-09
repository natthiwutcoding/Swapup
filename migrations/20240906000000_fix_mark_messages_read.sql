-- Drop the function if it exists to avoid conflicts
DROP FUNCTION IF EXISTS public.mark_messages_as_read(UUID, UUID);

-- Recreate the function with proper error handling
CREATE OR REPLACE FUNCTION public.mark_messages_as_read(
    chat_id_param UUID,
    user_id_param UUID
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Check if the chat exists
    IF NOT EXISTS (SELECT 1 FROM chats WHERE id = chat_id_param) THEN
        RAISE EXCEPTION 'Chat with ID % does not exist', chat_id_param;
    END IF;

    -- Check if the user exists
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = user_id_param::text) THEN
        RAISE EXCEPTION 'User with ID % does not exist', user_id_param;
    END IF;

    -- Update messages
    UPDATE public.messages 
    SET is_read = true 
    WHERE 
        chat_id = chat_id_param 
        AND sender_id != user_id_param 
        AND is_read = false;

    -- Log the update
    RAISE NOTICE 'Marked messages as read for chat % and user %', chat_id_param, user_id_param;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error in mark_messages_as_read: %', SQLERRM;
        RAISE;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.mark_messages_as_read(UUID, UUID) TO authenticated;

-- Create a comment for the function
COMMENT ON FUNCTION public.mark_messages_as_read IS 'Marks messages as read for a specific chat and user';

-- Verify the function was created
SELECT 
    routine_name, 
    routine_type, 
    data_type
FROM 
    information_schema.routines 
WHERE 
    routine_name = 'mark_messages_as_read' 
    AND routine_schema = 'public';
