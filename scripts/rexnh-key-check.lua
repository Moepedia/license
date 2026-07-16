--[[
    rexnh Key Check
    Docs: https://inieyyy.github.io/Growlauncher-Documentation/

    Paste this at the very TOP of your script, before any other logic.
    Replace YOUR_API_BASE below with your deployed website URL.
]]

local KEY_API      = "https://YOUR_API_BASE/api/rexnh-keyvalidation"
local KEY_RECHECK  = 10 * 60 -- re-check every 10 minutes while running

-- Files used to remember the key + device id on this device, so the user
-- only has to paste their key once. Two paths cover GrowLauncher v6 and v7.
local paths = {
    "/storage/emulated/0/Android/media/launcher.powerkuy.growlauncher/.rexnh.lua",
    "/storage/emulated/0/Android/data/launcher.powerkuy.growlauncher/files/.rexnh.lua",
}

-- ── device id (generated once per device, then reused forever) ─────────────
local function uuid4()
    math.randomseed(os.time() + (os.clock() * 1000))
    local template = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"
    return (template:gsub("[xy]", function(c)
        local v = (c == "x") and math.random(0, 15) or math.random(8, 11)
        return string.format("%x", v)
    end))
end

local function readStore()
    for _, p in ipairs(paths) do
        local f = io.open(p, "r")
        if f then
            local content = f:read("*all")
            f:close()
            local key = content:match("key=([^\n]+)")
            local device = content:match("device=([^\n]+)")
            return key, device
        end
    end
    return nil, nil
end

local function writeStore(key, device)
    for _, p in ipairs(paths) do
        local f = io.open(p, "w")
        if f then
            f:write("key=" .. key .. "\ndevice=" .. device)
            f:close()
            return true
        end
    end
    return false
end

-- ── API validation ──────────────────────────────────────────────────────────
local function validateKey(key, deviceId)
    if not key or key == "" then
        return false, "Key is empty"
    end

    local url = KEY_API .. "?checkkey=" .. key .. "&device_id=" .. deviceId
    local response, errorMsg = fetch(url)

    if not response then
        return false, "Connection failed: " .. tostring(errorMsg)
    end
    if response:find('"valid":true') then
        return true, "Valid"
    end

    local message = response:match('"message":"([^"]+)"') or "Invalid key"
    return false, message
end

-- ── run initial check ───────────────────────────────────────────────────────
local savedKey, savedDevice = readStore()
local deviceId = savedDevice or uuid4()

-- If no key saved yet, ask the user for one (adapt to your executor's input UI)
local myKey = savedKey
if not myKey or myKey == "" then
    myKey = promptInput and promptInput("Masukkan key rexnh kamu:") or ""
end

local ok, msg = validateKey(myKey, deviceId)

if not ok then
    LogToConsole("[rexnh] Key check failed: " .. msg)
    if sendDialog then
        sendDialog({
            title = "Key Diperlukan",
            message = "Key tidak valid: " .. msg .. "\n\nDapatkan key dari admin rexnh.",
        })
    end
    return -- stop the script
end

writeStore(myKey, deviceId)
LogToConsole("[rexnh] Key OK, device " .. deviceId .. " terdaftar. Menjalankan script...")

-- ── periodic re-check in the background ─────────────────────────────────────
local lastCheck = os.time()
if runThread then
    runThread(function()
        while true do
            Sleep(60000)
            if os.time() - lastCheck >= KEY_RECHECK then
                lastCheck = os.time()
                local valid, vmsg = validateKey(myKey, deviceId)
                if not valid then
                    LogToConsole("[rexnh] Key revoked: " .. vmsg)
                    if sendDialog then
                        sendDialog({ title = "Key Dicabut", message = vmsg })
                    end
                    if stopmyscript then stopmyscript() end -- replace with your stop function
                    return
                end
            end
        end
    end)
end

-- ── your script logic starts here ───────────────────────────────────────────
