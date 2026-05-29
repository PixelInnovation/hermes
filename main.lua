function love.load()
    x = 100
    y = 100
end

function love.update(dt)
    -- Just a little demo animation to show live reloading
    x = x + 100 * dt
    if x > 800 then x = 0 end
end

function love.draw()
    love.graphics.print("Live reload perfectly separated. Game strictly in root.", x, y)
end
