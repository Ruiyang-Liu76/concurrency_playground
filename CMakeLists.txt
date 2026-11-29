cmake_minimum_required(VERSION 3.20)
project(concurrency_playground CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

add_compile_options(-Wall -Wextra -Wpedantic)

# Sanitizer switch: -DSANITIZER=thread | address | undefined
set(SANITIZER "" CACHE STRING "Sanitizer to enable (thread, address, undefined)")
if(SANITIZER)
  add_compile_options(-fsanitize=${SANITIZER} -fno-omit-frame-pointer -g)
  add_link_options(-fsanitize=${SANITIZER})
endif()

find_package(Threads REQUIRED)

# Every folder under labs/ becomes one executable, named after the folder,
# built from all the .cpp files inside it. Just create a folder and start typing.
file(GLOB LAB_DIRS LIST_DIRECTORIES true ${CMAKE_SOURCE_DIR}/labs/*)
foreach(dir ${LAB_DIRS})
  if(IS_DIRECTORY ${dir})
    file(GLOB srcs CONFIGURE_DEPENDS ${dir}/*.cpp)
    if(srcs)
      get_filename_component(name ${dir} NAME)
      add_executable(${name} ${srcs})
      target_link_libraries(${name} PRIVATE Threads::Threads)
    endif()
  endif()
endforeach()
