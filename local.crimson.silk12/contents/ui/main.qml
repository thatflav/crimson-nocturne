import org.kde.taskmanager as TaskManager
import org.kde.kwindowsystem
import QtQuick
import org.kde.plasma.plasmoid
import "motion.js" as Motion

WallpaperItem {
    id: root
    TaskManager.TasksModel {
        id: tasks
        groupMode: TaskManager.TasksModel.GroupDisabled
        filterMinimized: true
    }
    readonly property bool paused: !KWindowSystem.showingDesktop && tasks.activeTask.row >= 0
    onPausedChanged: if (eyes && eyes.available) eyes.requestPaint()
    Rectangle { anchors.fill: parent; color: "black" }
    Item {
        id: art
        property real phase: 0
        transform: Translate { y: 1.8 * Math.sin(art.phase * 13) }
        width: 1776
        height: 1024
        transformOrigin: Item.BottomRight
        anchors.right: parent.right
        anchors.bottom: parent.bottom
        scale: 0.66 * Math.min(root.width / 1536, root.height / 865)
        property string portrait: Qt.resolvedUrl("portrait.png")
        Image {
            x: 240
            width: 1186
            height: 1024
            source: art.portrait
            sourceClipRect: Qt.rect(0,0,1186,1024)
        }
        Canvas {
            id: hair
            x: 1426
            width: 350
            height: 1024
            Component.onCompleted: loadImage(art.portrait)
            onImageLoaded: requestPaint()
            onPaint: if (isImageLoaded(art.portrait))
                Motion.hairFrame(getContext("2d"),art.portrait,art.phase)
        }
        Canvas {
            id: eyes
            x: 1020
            y: 370
            width: 310
            height: 150
            Component.onCompleted: loadImage(art.portrait)
            onImageLoaded: requestPaint()
            onPaint: if (isImageLoaded(art.portrait))
                Motion.frame(getContext("2d"),art.portrait,Date.now(),root.paused)
        }
        property int tick: 0
        property var symbols: Motion.particles()
        property var coords: Motion.positions(tick)
        Repeater {
            model: art.symbols
            delegate: Text {
                required property var modelData
                required property int index
                text: modelData.glyph
                font.family: "monospace"
                font.pixelSize: modelData.size
                color: modelData.ink
                x: art.coords[index*4]
                y: art.coords[index*4+1]
                rotation: art.coords[index*4+2]
                opacity: art.coords[index*4+3]
            }
        }
        // Schedule one frame at a time and compensate for timer drift.
        readonly property bool playing: visible && eyes.available && !root.paused
        onPlayingChanged: {
            if (playing) {
                clock.deadline = Date.now() + 1000/24
                clock.interval = 41
                clock.restart()
            } else clock.stop()
        }
        Timer {
            id: clock
            property double deadline: 0
            onTriggered: {
                if (!art.playing) return
                var now = Date.now()
                var lag = now - deadline
                var steps = lag < 0 || lag > 1000 ? 1 : 1+Math.floor(lag*24/1000)
                if (Math.abs(lag)>1000) deadline=now
                deadline += steps*1000/24
                art.tick = (art.tick+steps)%1440
                art.phase = art.tick*Math.PI/720
                hair.requestPaint()
                if (sensor.dirty) sensor.track()
                if (Motion.needsEyes(now)) eyes.requestPaint()
                interval = Math.min(50, Math.max(1,Math.floor(deadline-Date.now())))
                restart()
            }
        }
    }
    Item {
        id: sensor
        parent: root.Window.window ? root.Window.window.contentItem : root
        anchors.fill: parent
        z: 100000
        visible: root.visible
        property point cursorPos: hover.point.position
        property bool dirty: true
        function track() {
            dirty = false
            if (root.paused || !hover.hovered || !visible) return
            var p = art.mapFromItem(sensor, cursorPos.x, cursorPos.y)
            Motion.look(p.x-240,p.y,Date.now())
        }
        onCursorPosChanged: dirty = true
        HoverHandler {
            id: hover
            blocking: false
            onHoveredChanged: sensor.dirty = true
        }
    }
}
