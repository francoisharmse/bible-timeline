import { useState, useRef, useEffect } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { Box, Typography, Modal, IconButton, Chip, Tooltip, Button } from '@mui/material'
import { Timeline, TimelineItem, TimelineSeparator, TimelineConnector, TimelineContent, TimelineDot } from '@mui/lab'
import { ChildCare, Warning, Close as CloseIcon, Today, Book, AccountBalance, Rocket, Add, Whatshot } from '@mui/icons-material'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCross, faStarOfLife, faCross as faCoffinCross, faArrowUp } from '@fortawesome/free-solid-svg-icons'
import { timelineData } from './data.js'



const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
})

function getEventTypeLabel(event) {
  if (!event) return ''
  if (event.type === 'birth') {
    // Check if this is a Bible Book
    if (event.categories && event.categories.includes('Bible Books')) {
      return 'Start'
    }
    return 'Birth'
  }
  if (event.name === 'The Flood') {
    return 'Great Flood'
  }
  if (event.name === 'Enoch') {
    return 'Raptured'
  }
  // Check if this is a Bible Book death event
  if (event.categories && event.categories.includes('Bible Books')) {
    return 'Completed'
  }
  return 'Death'
}

function App() {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [zoomLevel, setZoomLevel] = useState(1)
  const timelineContainerRef = useRef(null)
  const [activeFilters, setActiveFilters] = useState({
    Biblical: false,
    Roman: false,
    'Old Testament': false,
    'New Testament': false,
    'World Power': false,
    'Abraham': false,
    'Job': false,
    'Adam': false,
    'Flood': false,
    'Bible Books': false,
    'Jesus': false,
    'War': false
  })
  const [omitFilters, setOmitFilters] = useState({
    Biblical: false,
    Roman: false,
    'Old Testament': false,
    'New Testament': false,
    'World Power': false,
    'Abraham': false,
    'Job': false,
    'Adam': false,
    'Flood': false,
    'Bible Books': false,
    'Jesus': false,
    'War': false
  })
  const [selectedDay, setSelectedDay] = useState(null)

  const handleEventClick = (event, type) => {
    setSelectedEvent({ ...event, type })
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setSelectedEvent(null)
  }

  const toggleFilter = (category) => {
    setActiveFilters(prev => ({
      ...prev,
      [category]: !prev[category]
    }))
    // Automatically deselect omit filter when main filter is clicked
    setOmitFilters(prev => ({
      ...prev,
      [category]: false
    }))
  }

  const toggleOmitFilter = (category) => {
    setOmitFilters(prev => ({
      ...prev,
      [category]: !prev[category]
    }))
  }

  const resetFilters = () => {
    setActiveFilters({
      Biblical: false,
      Roman: false,
      'Old Testament': false,
      'New Testament': false,
      'World Power': false,
      'Abraham': false,
      'Job': false,
      'Adam': false,
      'Flood': false,
      'Bible Books': false,
      'Jesus': false,
      'War': false
    })
    setOmitFilters({
      Biblical: false,
      Roman: false,
      'Old Testament': false,
      'New Testament': false,
      'World Power': false,
      'Abraham': false,
      'Job': false,
      'Adam': false,
      'Flood': false,
      'Bible Books': false,
      'Jesus': false,
      'War': false
    })
  }

  const deselectAllFilters = () => {
    setActiveFilters({
      Biblical: false,
      Roman: false,
      'Old Testament': false,
      'New Testament': false,
      'World Power': false,
      'Abraham': false,
      'Job': false,
      'Adam': false,
      'Flood': false,
      'Bible Books': false,
      'Jesus': false,
      'War': false
    })
    setOmitFilters({
      Biblical: false,
      Roman: false,
      'Old Testament': false,
      'New Testament': false,
      'World Power': false,
      'Abraham': false,
      'Job': false,
      'Adam': false,
      'Flood': false,
      'Bible Books': false,
      'Jesus': false,
      'War': false
    })
  }

  const handleDayClick = (dayNumber, startYear, endYear) => {
    if (selectedDay === dayNumber) {
      setSelectedDay(null) // Clear selection if clicking the same day
    } else {
      setSelectedDay({ day: dayNumber, start: startYear, end: endYear })
    }
  }

  const handleWheel = (event) => {
    if (event.metaKey || event.ctrlKey) { // cmd on Mac, ctrl on Windows
      event.preventDefault()
      event.stopPropagation()
      event.nativeEvent.preventDefault()
      event.nativeEvent.stopImmediatePropagation()

      const delta = event.deltaY > 0 ? -0.25 : 0.25
      setZoomLevel(prevZoom => {
        const newZoom = Math.max(0.5, Math.min(5, prevZoom + delta))
        return newZoom
      })
      return false
    }
  }

  useEffect(() => {
    const container = timelineContainerRef.current
    if (!container) return

    const handleWheelEvent = (event) => {
      if (event.metaKey || event.ctrlKey) {
        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()

        const container = timelineContainerRef.current
        if (!container) return false

        // Get current scroll position and mouse position
        const scrollLeft = container.scrollLeft
        const scrollTop = container.scrollTop
        const mouseX = event.clientX - container.getBoundingClientRect().left + scrollLeft
        const mouseY = event.clientY - container.getBoundingClientRect().top + scrollTop

        const delta = event.deltaY > 0 ? -0.25 : 0.25
        setZoomLevel(prevZoom => {
          const newZoom = Math.max(0.5, Math.min(5, prevZoom + delta))

          // Calculate new scroll position to keep mouse cursor centered
          const zoomRatio = newZoom / prevZoom
          const newScrollLeft = mouseX * zoomRatio - mouseX + scrollLeft
          const newScrollTop = mouseY * zoomRatio - mouseY + scrollTop

          // Apply new scroll position after zoom change
          setTimeout(() => {
            container.scrollLeft = newScrollLeft
            container.scrollTop = newScrollTop
          }, 0)

          return newZoom
        })
        return false
      }
    }

    // Add wheel event listener with passive: false to allow preventDefault
    container.addEventListener('wheel', handleWheelEvent, { passive: false })

    return () => {
      container.removeEventListener('wheel', handleWheelEvent)
    }
  }, [])

  const filterEvents = (events) => {
    return events.filter(event => {
      // Check if any omit filters are active
      const anyOmitFilterActive = Object.values(omitFilters).some(value => value === true);

      // If omit filters are active, exclude events with those categories
      if (anyOmitFilterActive && event.categories && event.categories.length > 0) {
        const hasOmittedCategory = event.categories.some(category => omitFilters[category])
        if (hasOmittedCategory) return false
      }

      // Check if any include filters are active
      const anyFilterActive = Object.values(activeFilters).some(value => value === true);

      // If no include filters are active, show all remaining events
      if (!anyFilterActive) {
        // Still apply DAY filter if a day is selected
        if (selectedDay) {
          const dayStart = selectedDay.start;
          const dayEnd = selectedDay.end;
          return event.year >= dayStart && event.year <= dayEnd;
        }
        return true;
      }

      // Apply category filters when filters are active
      if (!event.categories || event.categories.length === 0) {
        if (!activeFilters['Biblical']) return false // Hide untagged events if Biblical is filtered out
      } else {
        const hasMatchingCategory = event.categories.some(category => activeFilters[category])
        if (!hasMatchingCategory) return false
      }

      // Apply DAY filter if a day is selected
      if (selectedDay) {
        const dayStart = selectedDay.start;
        const dayEnd = selectedDay.end;
        return event.year >= dayStart && event.year <= dayEnd;
      }

      return true;
    });
  }


  const timelineEvents = []
  timelineData.forEach(person => {
    // Handle special events like The Flood
    if (person.birthYear === null && person.deathYear !== null) {
      // This is a special event (like The Flood)
      timelineEvents.push({
        ...person,
        type: 'death', // Treat as death-type event for styling
        year: person.deathYear,
        verse: person.deathVerse
      })
    } else {
      // Handle regular birth events
      if (person.birthYear !== null) {
        timelineEvents.push({
          ...person,
          type: 'birth',
          year: person.birthYear,
          verse: person.birthVerse
        })
      }
      // Handle death events
      if (person.deathYear) {
        timelineEvents.push({
          ...person,
          type: 'death',
          year: person.deathYear,
          verse: person.deathVerse
        })
      }
    }
  })

  timelineEvents.sort((a, b) => a.year - b.year)
  const filteredTimelineEvents = filterEvents(timelineEvents)

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', width: '100%' }}>
        <Typography variant="h3" component="h1" gutterBottom align="center" color="primary" sx={{ py: 2 }}>
          Biblical Timeline
        </Typography>
        <Typography variant="subtitle1" gutterBottom align="center" color="text.secondary" sx={{ pb: 2 }}>
          PLACEHOLDER
        </Typography>

        <Box sx={{ width: '100%', mt: 2, position: 'relative' }}>
          {/* Floating filter controls - fixed at top left */}
          <Box sx={{
            position: 'absolute',
            top: 20,
            left: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            bgcolor: 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(8px)',
            p: 1.5,
            borderRadius: 3,
            border: '1px solid rgba(0, 0, 0, 0.1)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            zIndex: 1000,
            transition: 'all 0.3s ease',
            opacity: 0.5,
            '&:hover': {
              opacity: 1,
              bgcolor: 'rgba(255, 255, 255, 0.95)',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)'
            }
          }}>
            <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '10px' }}>
              FILTER
            </Typography>
            {Object.keys(activeFilters).map(category => (
              <Box key={category} sx={{ position: 'relative', display: 'inline-block' }}>
                <Chip
                  label={category}
                  onClick={() => toggleFilter(category)}
                  size="small"
                  sx={{
                    fontSize: '9px',
                    height: '24px',
                    bgcolor: omitFilters[category] ? 'error.main' : activeFilters[category] ? 'primary.main' : 'grey.300',
                    color: omitFilters[category] ? 'white' : activeFilters[category] ? 'white' : 'text.secondary',
                    '&:hover': {
                      bgcolor: omitFilters[category] ? 'error.dark' : activeFilters[category] ? 'primary.dark' : 'grey.400'
                    },
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                />
                {omitFilters[category] && (
                  <Box
                    onClick={() => toggleOmitFilter(category)}
                    sx={{
                      position: 'absolute',
                      top: '-8px',
                      left: '-8px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      bgcolor: 'error.main',
                      color: 'white',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      border: '2px solid white',
                      zIndex: 1,
                      '&:hover': {
                        bgcolor: 'error.dark'
                      }
                    }}
                  >
                    -
                  </Box>
                )}
                {!omitFilters[category] && (
                  <Box
                    onClick={() => toggleOmitFilter(category)}
                    sx={{
                      position: 'absolute',
                      top: '-8px',
                      left: '-8px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      bgcolor: 'grey.200',
                      color: 'text.secondary',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      border: '2px solid white',
                      zIndex: 1,
                      '&:hover': {
                        bgcolor: 'grey.300'
                      }
                    }}
                  >
                    -
                  </Box>
                )}
              </Box>
            ))}
            <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
              <Button
                onClick={resetFilters}
                size="small"
                variant="outlined"
                sx={{
                  fontSize: '8px',
                  height: '20px',
                  minWidth: '40px',
                  borderColor: 'primary.main',
                  color: 'primary.main',
                  '&:hover': {
                    borderColor: 'primary.dark',
                    bgcolor: 'primary.main',
                    color: 'white'
                  }
                }}
              >
                Clear All
              </Button>
            </Box>
            {selectedDay && (
              <Chip
                label={`DAY ${selectedDay.day} (${selectedDay.start}-${selectedDay.end})`}
                onDelete={() => setSelectedDay(null)}
                size="small"
                sx={{
                  fontSize: '9px',
                  height: '24px',
                  bgcolor: 'secondary.main',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'secondary.dark'
                  },
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              />
            )}
          </Box>

          {/* Floating zoom controls - fixed at bottom right */}
          <Box sx={{
            position: 'absolute',
            top: 20,
            right: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            bgcolor: 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(8px)',
            p: 1.5,
            borderRadius: 3,
            border: '1px solid rgba(0, 0, 0, 0.1)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            zIndex: 1000,
            transition: 'all 0.3s ease',
            opacity: 0.5,
            '&:hover': {
              opacity: 1,
              bgcolor: 'rgba(255, 255, 255, 0.95)',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)'
            }
          }}>
            <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '10px' }}>
              ZOOM
            </Typography>
            <IconButton
              onClick={() => setZoomLevel(Math.min(5, zoomLevel + 0.5))}
              disabled={zoomLevel >= 5}
              size="small"
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                width: 32,
                height: 32,
                '&:hover': { bgcolor: 'primary.dark' },
                '&:disabled': { bgcolor: 'grey.300', color: 'grey.500' }
              }}
            >
              <Typography sx={{ fontSize: '18px', fontWeight: 'bold' }}>+</Typography>
            </IconButton>
            <Typography variant="caption" sx={{ minWidth: '50px', textAlign: 'center', fontWeight: 'bold', fontSize: '11px' }}>
              {Math.round(zoomLevel * 100)}%
            </Typography>
            <IconButton
              onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.5))}
              disabled={zoomLevel <= 0.5}
              size="small"
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                width: 32,
                height: 32,
                '&:hover': { bgcolor: 'primary.dark' },
                '&:disabled': { bgcolor: 'grey.300', color: 'grey.500' }
              }}
            >
              <Typography sx={{ fontSize: '18px', fontWeight: 'bold' }}>-</Typography>
            </IconButton>
            <Button
              onClick={() => setZoomLevel(1)}
              disabled={zoomLevel === 1}
              size="small"
              variant="contained"
              sx={{
                bgcolor: 'secondary.main',
                color: 'white',
                minWidth: '60px',
                height: '32px',
                fontSize: '10px',
                fontWeight: 'bold',
                '&:hover': { bgcolor: 'secondary.dark' },
                '&:disabled': { bgcolor: 'grey.300', color: 'grey.500' }
              }}
            >
              reset
            </Button>
          </Box>

          {(() => {
            // Precompute positions, collision-resolved label levels shared by labels area and sticky bar
            // Fixed timeline range from Year 0 to 6000 to accommodate full DAY periods
            const minYear = 0;
            const maxYear = 6000;
            const range = maxYear - minYear;

            const eventsWithPositions = filteredTimelineEvents.map((event, index) => {
              const position = ((event.year - minYear) / range) * 100;
              const pixelPosition = 200 + (position * 35 * zoomLevel);
              return { ...event, pixelPosition, originalIndex: index };
            });

            const sortedEvents = [...eventsWithPositions].sort((a, b) => a.pixelPosition - b.pixelPosition);

            const labelLevels = [];
            const levelHeight = 12;
            const collisionThreshold = 240;

            sortedEvents.forEach((event, index) => {
              let assignedLevel = 0;
              for (let level = 0; level < 90; level++) {
                let hasCollision = false;
                for (let i = 0; i < index; i++) {
                  if (labelLevels[i] === level) {
                    const distance = Math.abs(event.pixelPosition - sortedEvents[i].pixelPosition);
                    if (distance < collisionThreshold) { hasCollision = true; break; }
                  }
                }
                if (!hasCollision) { assignedLevel = level; break; }
              }
              labelLevels.push(assignedLevel);
            });

            const finalEvents = eventsWithPositions.map((event, index) => {
              const sortedIndex = sortedEvents.findIndex(e => e.originalIndex === index);
              return { ...event, labelLevel: labelLevels[sortedIndex] };
            });

            // Date markers (shared by bottom bar) - zoom-dependent
            const markers = [];

            // Determine marker intervals based on zoom level
            let majorInterval, mediumInterval, minorInterval, subInterval;

            if (zoomLevel >= 3) {
              // High zoom: show very detailed markers
              majorInterval = 50;
              mediumInterval = 25;
              minorInterval = 10;
              subInterval = 5;
            } else if (zoomLevel >= 2) {
              // Medium zoom: show detailed markers
              majorInterval = 100;
              mediumInterval = 50;
              minorInterval = 25;
              subInterval = 10;
            } else {
              // Low zoom: show standard markers
              majorInterval = 200;
              mediumInterval = 100;
              minorInterval = 50;
              subInterval = 25;
            }

            // Major markers
            for (let year = Math.ceil(minYear / majorInterval) * majorInterval; year <= maxYear; year += majorInterval) {
              const position = ((year - minYear) / range) * 100;
              const pixelPosition = 200 + (position * 35 * zoomLevel);
              markers.push({ year, position: pixelPosition, type: 'major' });
            }

            // Medium markers (but not major)
            for (let year = Math.ceil(minYear / mediumInterval) * mediumInterval; year <= maxYear; year += mediumInterval) {
              if (year % majorInterval !== 0) {
                const position = ((year - minYear) / range) * 100;
                const pixelPosition = 200 + (position * 35 * zoomLevel);
                markers.push({ year, position: pixelPosition, type: 'medium' });
              }
            }

            // Minor markers (but not major or medium)
            for (let year = Math.ceil(minYear / minorInterval) * minorInterval; year <= maxYear; year += minorInterval) {
              if (year % majorInterval !== 0 && year % mediumInterval !== 0) {
                const position = ((year - minYear) / range) * 100;
                const pixelPosition = 200 + (position * 35 * zoomLevel);
                markers.push({ year, position: pixelPosition, type: 'minor' });
              }
            }

            // Sub markers (but not major, medium, or minor)
            for (let year = Math.ceil(minYear / subInterval) * subInterval; year <= maxYear; year += subInterval) {
              if (year % majorInterval !== 0 && year % mediumInterval !== 0 && year % minorInterval !== 0) {
                const position = ((year - minYear) / range) * 100;
                const pixelPosition = 200 + (position * 35 * zoomLevel);
                markers.push({ year, position: pixelPosition, type: 'sub' });
              }
            }

            const TIMELINE_BAR_HEIGHT = 80;
            const maxLabelLevel = labelLevels.length ? Math.max(...labelLevels) : 0;
            const LABELS_AREA_HEIGHT = Math.max(200, (maxLabelLevel + 2) * levelHeight + 40);
            const timelineWidth = 4000 * zoomLevel;

            return (
              <Box
                ref={timelineContainerRef}
                sx={{
                  overflowX: 'auto',
                  overflowY: 'auto',
                  bgcolor: 'white',
                  borderRadius: 2,
                  p: 0,
                  border: '1px solid #e0e0e0',
                  maxHeight: '80vh',
                  position: 'relative'
                }}
              >
                <Box sx={{ position: 'relative', minWidth: `${timelineWidth}px` }}>
                  {/* Scrollable labels area above the timeline */}
                  <Box sx={{ position: 'relative', minWidth: `${timelineWidth}px`, height: `${LABELS_AREA_HEIGHT}px` }}>
                    {finalEvents.map((event, index) => (
                      <Typography
                        key={`label-${index}`}
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          bottom: `${20 + (event.labelLevel * levelHeight)}px`,
                          left: `${event.pixelPosition}px`,
                          transform: 'translateX(-50%)',
                          fontSize: event.name === 'Jesus born' ? '10px' : '8px',
                          fontWeight: event.name === 'Jesus born' ? 'bold' : 'bold',
                          color: event.name === 'Jesus born' ? 'primary.main' : 'text.primary',
                          textAlign: 'center',
                          width: event.name === 'Jesus born' ? '100px' : '80px',
                          lineHeight: 1.2,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease-in-out',
                          '&:hover': {
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: 'primary.main',
                            textDecoration: 'underline',
                            transform: 'translateX(-50%) scale(1.3)',
                            width: 'auto',
                            minWidth: '120px',
                            maxWidth: '300px',
                            whiteSpace: 'nowrap',
                            overflow: 'visible',
                            textOverflow: 'unset',
                            zIndex: 100,
                            textShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }
                        }}
                        onClick={() => handleEventClick(event, event.type)}
                        onMouseEnter={() => setHoveredIndex(event.originalIndex)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        {event.name} ({event.year})
                      </Typography>
                    ))}
                  </Box>

                  {/* Static timeline bar sticky at the bottom (baseline, icons, date markers) */}
                  <Box sx={{
                    position: 'sticky',
                    bottom: 0,
                    left: 0,
                    minWidth: `${timelineWidth}px`,
                    height: `${TIMELINE_BAR_HEIGHT + 40}px`,
                    bgcolor: 'white',
                    borderTop: '1px solid #e0e0e0',
                    zIndex: 20
                  }}>
                    {/* Colored Day periods underneath the timeline */}
                    {[
                      { day: 1, start: 0, end: 1000, color: '#2196F3' },
                      { day: 2, start: 1000, end: 2000, color: '#9C27B0' },
                      { day: 3, start: 2000, end: 3000, color: '#4CAF50' },
                      { day: 4, start: 3000, end: 4000, color: '#FF9800' },
                      { day: 5, start: 4000, end: 5000, color: '#E91E63' },
                      { day: 6, start: 5000, end: 6000, color: '#FDD835' }
                    ].map((period) => {
                      const startPos = ((period.start - minYear) / range) * 100;
                      const endPos = ((period.end - minYear) / range) * 100;
                      const startPixel = 200 + (startPos * 35 * zoomLevel);
                      const endPixel = 200 + (endPos * 35 * zoomLevel);
                      // Subtract 1 pixel to prevent overlap between adjacent DAY zones
                      const width = endPixel - startPixel - 1;

                      return (
                        <Box
                          key={`day-${period.day}`}
                          sx={{
                            position: 'absolute',
                            bottom: '0px',
                            left: `${startPixel}px`,
                            width: `${width}px`,
                            height: '30px',
                            bgcolor: period.color,
                            opacity: selectedDay?.day === period.day ? 0.8 : 0.3,
                            borderLeft: selectedDay?.day === period.day ? `4px solid ${period.color}` : `2px solid ${period.color}`,
                            borderRight: selectedDay?.day === period.day ? `4px solid ${period.color}` : `2px solid ${period.color}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'opacity 0.3s ease',
                            cursor: 'pointer',
                            '&:hover': {
                              opacity: selectedDay?.day === period.day ? 0.9 : 0.6
                            }
                          }}
                          onClick={() => handleDayClick(period.day, period.start, period.end)}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontSize: '12px',
                              fontWeight: '900',
                              color: 'black',
                              textShadow: '0 0 4px white, 0 0 8px white, 0 0 12px white',
                              pointerEvents: 'none',
                              letterSpacing: '1px',
                              opacity: 0.9
                            }}
                          >
                            DAY {period.day}
                          </Typography>
                        </Box>
                      );
                    })}
                    {/* Timeline base line */}
                    <Box sx={{
                      position: 'absolute',
                      top: '20px',
                      left: '100px',
                      right: '100px',
                      height: '2px',
                      bgcolor: 'grey.400'
                    }} />

                    {/* Date markers */}
                    {markers.map((marker, index) => (
                      <Box key={`marker-${index}`}>
                        <Box sx={{
                          position: 'absolute',
                          top: marker.type === 'major' ? '20px' : '20px',
                          left: `${marker.position}px`,
                          width: marker.type === 'major' ? '3px' :
                                 marker.type === 'medium' ? '2px' :
                                 marker.type === 'minor' ? '1px' : '0.5px',
                          height: marker.type === 'major' ? '80px' :
                                  marker.type === 'medium' ? '42px' :
                                  marker.type === 'minor' ? '12px' : '6px',
                          bgcolor: marker.type === 'major' ? 'grey.700' :
                                   marker.type === 'medium' ? 'grey.600' :
                                   marker.type === 'minor' ? 'grey.400' : 'grey.300',
                          transform: marker.type === 'major' ? 'translate(-50%, 0%)' : 'translate(-50%, -50%)'
                        }} />
                        {marker.type === 'major' && (
                          <Typography
                            variant="caption"
                            sx={{
                              position: 'absolute',
                              top: '35px',
                              left: `${marker.position}px`,
                              transform: 'translateX(-50%)',
                              fontSize: '10px',
                              color: 'white',
                              fontWeight: 'bold',
                              textAlign: 'center',
                              backgroundColor: 'grey.700',
                              padding: '2px 4px',
                              borderRadius: '2px',
                              zIndex: 30
                            }}
                          >
                            Year {marker.year}
                          </Typography>
                        )}

                        {/* BCE/CE labels above the colored DAY sections */}
                        {marker.type === 'major' && (
                          <Typography
                            variant="caption"
                            sx={{
                              position: 'absolute',
                              bottom: '35px',
                              left: `${marker.position}px`,
                              transform: 'translateX(-50%)',
                              fontSize: '9px',
                              color: 'white',
                              fontWeight: 'bold',
                              textAlign: 'center',
                              whiteSpace: 'nowrap',
                              backgroundColor: 'grey.800',
                              padding: '2px 4px',
                              borderRadius: '2px',
                              zIndex: 30
                            }}
                          >
                            {marker.year === 4026 ? '0' :
                             marker.year < 4026 ? `${marker.year - 4026} BCE` :
                             `${marker.year - 4026} CE`}
                          </Typography>
                        )}
                      </Box>
                    ))}

                    {/* Timeline icons */}
                    {finalEvents.map((event, index) => {
                      let eventIcon;
                      if (event.name === 'NOW') {
                        eventIcon = <Today sx={{ fontSize: '10px', color: 'white' }} />;
                      } else if (event.categories && event.categories.includes('Jesus')) {
                        eventIcon = <FontAwesomeIcon icon={faCross} style={{ fontSize: '12px', color: 'white' }} />;
                      } else if (event.categories && event.categories.includes('War')) {
                        eventIcon = <Whatshot sx={{ fontSize: '10px', color: 'white' }} />;
                      } else if (event.categories && event.categories.includes('Bible Books')) {
                        eventIcon = <Book sx={{ fontSize: '10px', color: 'white' }} />;
                      } else if (event.categories && event.categories.includes('Roman')) {
                        eventIcon = <AccountBalance sx={{ fontSize: '10px', color: 'white' }} />;
                      } else if (event.categories && event.categories.includes('World Power')) {
                        eventIcon = <Rocket sx={{ fontSize: '10px', color: 'white' }} />;
                      } else if (event.name === 'The Flood') {
                        eventIcon = <Warning sx={{ fontSize: '10px', color: 'white' }} />;
                      } else if (event.name === 'Enoch' && event.type === 'death') {
                        eventIcon = <FontAwesomeIcon icon={faArrowUp} style={{ fontSize: '12px', color: 'white' }} />;
                      } else if (event.type === 'birth') {
                        eventIcon = <FontAwesomeIcon icon={faStarOfLife} style={{ fontSize: '12px', color: 'white' }} />;
                      } else if (event.type === 'death') {
                        eventIcon = <FontAwesomeIcon icon={faCoffinCross} style={{ fontSize: '12px', color: 'white' }} />;
                      } else {
                        eventIcon = <Warning sx={{ fontSize: '10px', color: 'white' }} />;
                      }

                      return (
                        <Tooltip
                          key={`icon-${index}`}
                          title={`${event.name} (Year ${event.year})`}
                          arrow
                          placement="top"
                        >
                          <Box
                            onClick={() => handleEventClick(event, event.type)}
                            sx={{
                              position: 'absolute',
                              top: event.name === 'Jesus born' ? '10px' : '20px',
                              left: `${event.pixelPosition}px`,
                              transform: hoveredIndex === event.originalIndex
                                ? 'translate(-50%, -50%) scale(1.8)'
                                : 'translate(-50%, -50%)',
                              transition: 'transform 0.2s',
                              zIndex: event.name === 'Jesus born' ? 40 : hoveredIndex === event.originalIndex ? 30 : 'auto',
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              bgcolor: event.categories && event.categories.includes('Jesus') ? 'gold' :
                                       event.categories && event.categories.includes('War') ? '#FF9800' :
                                       event.categories && event.categories.includes('Roman') ? 'purple' :
                                       event.categories && event.categories.includes('World Power') ? 'grey.700' :
                                       event.categories && event.categories.includes('Bible Books') ? 'orange' :
                                       event.type === 'birth' ? 'primary.main' :
                                       event.name === 'The Flood' ? 'error.main' :
                                       event.name === 'Enoch' && event.type === 'death' ? 'success.main' :
                                       'secondary.main',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              border: '2px solid white',
                              boxShadow: hoveredIndex === event.originalIndex
                                ? '0 0 12px rgba(25,118,210,0.8)'
                                : '0 2px 4px rgba(0,0,0,0.2)',
                              '&:hover': {
                                transform: 'translate(-50%, -50%) scale(1.8)',
                                zIndex: 30
                              }
                            }}
                          >
                            {eventIcon}
                          </Box>
                        </Tooltip>
                      );
                    })}
                  </Box>
                </Box>
              </Box>
            );
          })()}
        </Box>

        <Modal
          open={modalOpen}
          onClose={handleCloseModal}
          aria-labelledby="verse-modal-title"
          aria-describedby="verse-modal-description"
        >
          <Box sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 600,
            maxWidth: '90%',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography id="verse-modal-title" variant="h6" component="h2" sx={{ color: 'text.primary', fontWeight: 'bold' }}>
                {selectedEvent?.name} - {getEventTypeLabel(selectedEvent)} (Year {selectedEvent?.year})
              </Typography>
              <IconButton onClick={handleCloseModal}>
                <CloseIcon />
              </IconButton>
            </Box>
            <Typography id="verse-modal-description" sx={{ mt: 2, color: 'text.primary', fontWeight: 'medium' }}>
              {selectedEvent?.verse}
            </Typography>
          </Box>
        </Modal>
      </Box>
    </ThemeProvider>
  )
}

export default App
